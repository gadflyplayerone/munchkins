#!/usr/bin/env bash
set -euo pipefail

KP="${HOME}/.config/solana/devnet-keypair.json"
CANDIDATES=(
  "https://api.devnet.solana.com"
  # add your provider RPC below for reliability:
  # "https://devnet.helius-rpc.com/?api-key=YOUR_KEY"
)

echo "Solana CLI: $(solana --version)"
for URL in "${CANDIDATES[@]}"; do
  echo "Probing ${URL} ..."
  if curl -s --max-time 5 -H 'Content-Type: application/json' \
    -d '{"jsonrpc":"2.0","id":1,"method":"getHealth"}' "${URL}" | grep -q '"ok"'; then
    echo "✅ Healthy: ${URL}"
    solana config set --url "${URL}" >/dev/null
    solana balance --url "${URL}" --keypair "${KP}"
    exit 0
  else
    echo "⚠️  Health check failed on ${URL}"
  fi
done

echo "Spinning up local test validator..."
pkill -f solana-test-validator || true
(solanta-test-validator --reset --limit-ledger-size --quiet &)>/dev/null 2>&1 || true
sleep 2
solana config set --url http://127.0.0.1:8899 >/dev/null
solana airdrop 100 --keypair "${KP}" >/dev/null
solana balance --keypair "${KP}"
