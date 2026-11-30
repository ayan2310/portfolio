#!/usr/bin/env bash
# One-time setup of CT 105 (web) for the portfolio. Run from the laptop: ./deploy/setup-server.sh
# Idempotent: safe to run again.
set -euo pipefail
cd "$(dirname "$0")"
HOST="${DEPLOY_HOST:-me}"

scp -q ayan-portfolio.service "$HOST":/etc/systemd/system/ayan-portfolio.service
scp -q Caddyfile.snippet "$HOST":/tmp/ayan-portfolio.caddy

ssh "$HOST" 'bash -s' <<'REMOTE'
set -euo pipefail
if ! command -v node >/dev/null || ! command -v curl >/dev/null; then
  apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq nodejs curl >/dev/null
fi
id ayan-portfolio >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin ayan-portfolio
mkdir -p /opt/ayan-portfolio/.next/cache
chown -R ayan-portfolio:ayan-portfolio /opt/ayan-portfolio
[ -f /etc/ayan-portfolio.env ] || install -m 600 /dev/null /etc/ayan-portfolio.env
if ! grep -q '^:8081 {' /etc/caddy/Caddyfile; then
  cp /etc/caddy/Caddyfile "/etc/caddy/Caddyfile.bak-$(date +%F)"
  { echo; cat /tmp/ayan-portfolio.caddy; } >> /etc/caddy/Caddyfile
fi
rm -f /tmp/ayan-portfolio.caddy
caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null
systemctl daemon-reload
systemctl enable ayan-portfolio >/dev/null
systemctl restart caddy
echo "node $(node -v); caddy ok; service enabled"
REMOTE
