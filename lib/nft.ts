export type Trait = {
  type: string;
  value: string;
};

export type MarketplaceAction =
  | 'listing_created'
  | 'listing_cancelled'
  | 'purchase_completed'
  | 'bid_placed'
  | 'auction_closed';

export type Nft = {
  id: string;
  name: string;
  description: string;
  image: any;
  attributes: Trait[];
  initialOwner: string;
  initialPriceSol: number;
};

export const MUNCHKIN_NFT: Nft = {
  id: 'munchkin-001',
  name: 'Smokin’ Sensei',
  description:
    'An attitude-laden SOL-native AI companion. Each conversation re-shapes its persona while you trade, hodl, or auction it off.',
  image: require('@assets/nfts/munchkin.png'),
  attributes: [
    { type: 'Vibe', value: 'Streetwise' },
    { type: 'Element', value: 'Neon Mist' },
    { type: 'Disposition', value: 'Philosophically sarcastic' },
  ],
  initialOwner: 'CreatorVault',
  initialPriceSol: 1.5,
};
