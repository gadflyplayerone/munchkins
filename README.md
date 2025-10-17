# Munchkins Marketplace

Minimal Expo (React Native + Web) demo for a Solana NFT chatbot marketplace. Ships with:

- Unified marketplace screen for listing, buying, and auctioning the demo NFT.
- Memory-retaining chatbot UI wired with a lightweight persona engine.
- Solana devnet mint script (Bundlr + Metaplex) that mints the provided artwork as `Smokin’ Sensei`.
- Jest + Testing Library coverage and lint/typecheck scripts.

## Getting started

```bash
npm install
npm run start      # Launch Expo (Android/iOS/Web)
```

### Static analysis & tests

```bash
npm run lint
npm run typecheck
npm test
```

## Minting the NFT on devnet

1. Place the supplied artwork at `assets/nfts/munchkin.png` (replace the placeholder file).
2. Ensure your devnet keypair exists (default `~/.config/solana/id.json`) or export `KEYPAIR_PATH`.
3. Airdrop SOL to the signer: `solana airdrop 2 --url https://api.devnet.solana.com`.
4. Mint:

```bash
npm run mint:nft
```

Environment toggles:

- `NFT_SYMBOL` controls the token symbol (default `MUNCH`).
- `NFT_FEE_BPS` sets the seller fee in basis points.

The script uploads assets via Bundlr and returns the devnet explorer link once minted.

## Project structure

- `app/` – Expo Router screens (`index` marketplace, `chat` chatbot).
- `components/` – `NFTCard` UI component.
- `hooks/` – Zustand stores for marketplace and chat memory.
- `lib/` – NFT metadata and chatbot persona logic.
- `scripts/` – Solana mint script.
- `__tests__/` – Jest-based coverage for stores, chatbot, and UI wiring.

Swap the artwork, connect real RPC/chat backends, and expand the collection as needed. The current setup stays intentionally minimal and offline-friendly.
