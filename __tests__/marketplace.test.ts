import { act } from '@testing-library/react-native';
import { useMarketplace } from '@hooks/useMarketplace';

describe('useMarketplace store', () => {
  beforeEach(() => {
    act(() => {
      useMarketplace.getState().resetMarketplace();
    });
  });

  it('initialises with the munchkin NFT listed', () => {
    const state = useMarketplace.getState();
    expect(state.nft.id).toBe('munchkin-001');
    expect(state.status).toBe('listed');
    expect(state.listedPriceSol).toBeGreaterThan(0);
    expect(state.history).toHaveLength(1);
  });

  it('can update listing price and owner', () => {
    act(() => {
      useMarketplace.getState().listForSale(2.25, 'NewOwner');
    });
    const state = useMarketplace.getState();
    expect(state.listedPriceSol).toBe(2.25);
    expect(state.owner).toBe('NewOwner');
    expect(state.history[state.history.length - 1].type).toBe('listing_created');
  });

  it('marks NFT sold when purchased', () => {
    act(() => {
      useMarketplace.getState().purchase('WinnerWallet');
    });
    const state = useMarketplace.getState();
    expect(state.status).toBe('sold');
    expect(state.owner).toBe('WinnerWallet');
    expect(state.history[state.history.length - 1].type).toBe('purchase_completed');
  });

  it('tracks highest bid for auctions', () => {
    act(() => {
      useMarketplace.getState().placeBid('BidderA', 1.9);
    });
    const firstState = useMarketplace.getState();
    expect(firstState.auction.active).toBe(true);
    expect(firstState.auction.highestBidder).toBe('BidderA');

    act(() => {
      useMarketplace.getState().placeBid('BidderB', 2.1);
    });
    const secondState = useMarketplace.getState();
    expect(secondState.auction.highestBidder).toBe('BidderB');
    expect(secondState.auction.highestBidLamports).toBeGreaterThan(
      firstState.auction.highestBidLamports,
    );
  });
});
