#!/usr/bin/env bash
# Build on the laptop and push the standalone server to CT 105 (web) on the R740.
# The container is too small (512 MB) to build there. DEPLOY_HOST is an SSH alias (~/.ssh/config).
set -euo pipefail
cd "$(dirname "$0")/.."
HOST="${DEPLOY_HOST:-me}"

pnpm install --frozen-lockfile
pnpm build

# Standalone output needs the static assets and public/ copied in next to server.js.
OUT=.next/standalone
rm -rf "$OUT/.next/static" "$OUT/public"
cp -r .next/static "$OUT/.next/static"
cp -r public "$OUT/public"

# Keep the server's ISR cache (.next/cache) across deploys; everything else is replaced.
rsync -az --delete --exclude '.next/cache/' "$OUT/" "$HOST":/opt/ayan-portfolio/
ssh "$HOST" 'chown -R ayan-portfolio:ayan-portfolio /opt/ayan-portfolio && systemctl restart ayan-portfolio'

for i in $(seq 1 20); do
  if ssh "$HOST" 'curl -fsS -o /dev/null http://127.0.0.1:8081/'; then
    echo "Deployed to $HOST: https://ayan.lpuehringer.dev"
    exit 0
  fi
  sleep 1
done
echo "Deploy copied, but the site does not answer on $HOST:8081. Check: ssh $HOST journalctl -u ayan-portfolio -n 50" >&2
exit 1
