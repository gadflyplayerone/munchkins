import { create } from 'zustand';
import type { MarketplaceAction, Nft } from '@lib/nft';
import { MUNCHKIN_NFT } from '@lib/nft';

export type MarketplaceEvent = {
  id: string;
  type: MarketplaceAction;
  at: string;
  payload?: Record<string, unknown>;
};

type AuctionState = {
  active: boolean;
  highestBidLamports: number;
  highestBidder?: string;
  endsAt?: string;
};

type MarketplaceState = {
  nft: Nft;
  owner: string;
  listedPriceSol: number;
  status: 'not_listed' | 'listed' | 'sold';
  auction: AuctionState;
  history: MarketplaceEvent[];
  listForSale: (priceSol: number, owner: string) => void;
  cancelListing: () => void;
  purchase: (buyer: string) => void;
  placeBid: (bidder: string, amountSol: number) => void;
  endAuction: () => void;
  resetMarketplace: () => void;
};

const nowIso = () => new Date().toISOString();

const toLamports = (sol: number) => Math.round(sol * 1_000_000_000);
const fromLamports = (lamports: number) => lamports / 1_000_000_000;

export const useMarketplace = create<MarketplaceState>((set, get) => ({
  nft: MUNCHKIN_NFT,
  owner: MUNCHKIN_NFT.initialOwner,
  listedPriceSol: MUNCHKIN_NFT.initialPriceSol,
  status: 'listed',
  auction: {
    active: false,
    highestBidLamports: toLamports(MUNCHKIN_NFT.initialPriceSol * 0.8),
  },
  history: [
    {
      id: 'evt-0',
      type: 'listing_created',
      at: nowIso(),
      payload: {
        priceSol: MUNCHKIN_NFT.initialPriceSol,
        owner: MUNCHKIN_NFT.initialOwner,
      },
    },
  ],
  listForSale: (priceSol, owner) =>
    set((state) => ({
      listedPriceSol: priceSol,
      owner,
      status: 'listed',
      auction: { ...state.auction, active: false },
      history: [
        ...state.history,
        {
          id: `evt-${state.history.length}`,
          type: 'listing_created',
          at: nowIso(),
          payload: { priceSol, owner },
        },
      ],
    })),
  cancelListing: () =>
    set((state) => ({
      status: 'not_listed',
      history: [
        ...state.history,
        {
          id: `evt-${state.history.length}`,
          type: 'listing_cancelled',
          at: nowIso(),
          payload: { owner: state.owner },
        },
      ],
    })),
  purchase: (buyer) =>
    set((state) => ({
      owner: buyer,
      status: 'sold',
      history: [
        ...state.history,
        {
          id: `evt-${state.history.length}`,
          type: 'purchase_completed',
          at: nowIso(),
          payload: { buyer, priceSol: state.listedPriceSol },
        },
      ],
    })),
  placeBid: (bidder, amountSol) =>
    set((state) => {
      const lamports = toLamports(amountSol);
      const { auction } = state;
      if (!auction.active) {
        return {
          auction: {
            active: true,
            highestBidLamports: lamports,
            highestBidder: bidder,
            endsAt: new Date(Date.now() + 1000 * 60 * 60).toISOString(),
          },
          history: [
            ...state.history,
            {
              id: `evt-${state.history.length}`,
              type: 'bid_placed',
              at: nowIso(),
              payload: { bidder, amountSol },
            },
          ],
        };
      }

      if (lamports <= auction.highestBidLamports) {
        return state;
      }

      return {
        auction: {
          ...auction,
          highestBidLamports: lamports,
          highestBidder: bidder,
        },
        history: [
          ...state.history,
          {
            id: `evt-${state.history.length}`,
            type: 'bid_placed',
            at: nowIso(),
            payload: { bidder, amountSol },
          },
        ],
      };
    }),
  endAuction: () =>
    set((state) => ({
      auction: { active: false, highestBidLamports: state.auction.highestBidLamports },
      history: [
        ...state.history,
        {
          id: `evt-${state.history.length}`,
          type: 'auction_closed',
          at: nowIso(),
          payload: {
            winner: state.auction.highestBidder,
            amountSol: fromLamports(state.auction.highestBidLamports),
          },
        },
      ],
    })),
  resetMarketplace: () =>
    set(() => ({
      nft: MUNCHKIN_NFT,
      owner: MUNCHKIN_NFT.initialOwner,
      listedPriceSol: MUNCHKIN_NFT.initialPriceSol,
      status: 'listed',
      auction: {
        active: false,
        highestBidLamports: toLamports(MUNCHKIN_NFT.initialPriceSol * 0.8),
      },
      history: [
        {
          id: 'evt-0',
          type: 'listing_created',
          at: nowIso(),
          payload: {
            priceSol: MUNCHKIN_NFT.initialPriceSol,
            owner: MUNCHKIN_NFT.initialOwner,
          },
        },
      ],
    })),
}));

export const selectAuction = (state: MarketplaceState) => ({
  active: state.auction.active,
  highestBid: fromLamports(state.auction.highestBidLamports),
  highestBidder: state.auction.highestBidder,
  endsAt: state.auction.endsAt,
});
