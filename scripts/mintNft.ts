import fs from 'fs';
import os from 'os';
import path from 'path';
import { Connection, Keypair } from '@solana/web3.js';
import {
  Metaplex,
  bundlrStorage,
  keypairIdentity,
  toMetaplexFile,
  toBigNumber,
} from '@metaplex-foundation/js';
import { fileURLToPath } from 'url';

type MintConfig = {
  symbol: string;
  sellerFeeBasisPoints: number;
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CONFIG: MintConfig = {
  symbol: process.env.NFT_SYMBOL ?? 'MUNCH',
  sellerFeeBasisPoints: Number(process.env.NFT_FEE_BPS ?? 500),
};

const NFT_ASSET_PATH = path.resolve(__dirname, '../assets/nfts/munchkin.png');
const METADATA = {
  name: 'Smokin’ Sensei',
  description:
    'The OG Munchkin. A Solana-native chatbot NFT whose memory evolves with every conversation.',
  attributes: [
    { trait_type: 'Vibe', value: 'Streetwise' },
    { trait_type: 'Element', value: 'Neon Mist' },
    { trait_type: 'Disposition', value: 'Philosophically sarcastic' },
  ],
};

const loadKeypair = (keypairPath: string) => {
  const raw = fs.readFileSync(keypairPath, 'utf-8');
  const secret = Uint8Array.from(JSON.parse(raw));
  return Keypair.fromSecretKey(secret);
};

const resolveKeypairPath = () => {
  const provided = process.env.KEYPAIR_PATH;
  if (provided) {
    return path.resolve(provided);
  }
  return path.join(os.homedir(), '.config', 'solana', 'id.json');
};

async function main() {
  if (!fs.existsSync(NFT_ASSET_PATH)) {
    throw new Error(
      `NFT asset not found at ${NFT_ASSET_PATH}. Please drop the provided artwork there before minting.`,
    );
  }

  const connection = new Connection('https://api.devnet.solana.com', 'confirmed');
  const keypair = loadKeypair(resolveKeypairPath());

  const metaplex = Metaplex.make(connection)
    .use(keypairIdentity(keypair))
    .use(
      bundlrStorage({
        address: 'https://devnet.bundlr.network',
        providerUrl: 'https://api.devnet.solana.com',
        timeout: 60_000,
      }),
    );

  console.log('Uploading asset to Bundlr...');
  const imageBuffer = fs.readFileSync(NFT_ASSET_PATH);
  const file = toMetaplexFile(imageBuffer, 'munchkin.png');
  const imageUri = await metaplex.storage().upload(file);
  console.log('Image URI:', imageUri);

  console.log('Uploading metadata...');
  const { uri } = await metaplex.nfts().uploadMetadata({
    ...METADATA,
    image: imageUri,
    symbol: CONFIG.symbol,
    properties: {
      files: [{ type: 'image/png', uri: imageUri }],
      category: 'image',
    },
  });
  console.log('Metadata URI:', uri);

  console.log('Minting NFT on devnet...');
  const { nft } = await metaplex.nfts().create(
    {
      uri,
      name: METADATA.name,
      sellerFeeBasisPoints: CONFIG.sellerFeeBasisPoints,
      symbol: CONFIG.symbol,
      isMutable: true,
      maxSupply: toBigNumber(1),
    },
    { commitment: 'finalized' },
  );

  console.log('Minted NFT address:', nft.address.toBase58());
  console.log('View on explorer: https://explorer.solana.com/address/' + nft.address.toBase58() + '?cluster=devnet');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
