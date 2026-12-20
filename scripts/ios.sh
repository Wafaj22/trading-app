#!/usr/bin/env bash
# Build the web app for iOS against the API on this Mac, then run it on a device or simulator.
# Usage: pnpm ios   (needs `docker compose up` or `pnpm dev:api` running on port 8080)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"

IP="$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || true)"
if [ -z "$IP" ]; then
  echo "Error: no LAN IP found on en0 or en1. Connect this Mac to Wi-Fi (the phone's network) and try again." >&2
  exit 1
fi

API_URL="http://$IP:8080"
WS_URL="ws://$IP:8080/ws"

cat > "$ROOT/.env.ios" <<ENV
# Written by scripts/ios.sh (pnpm ios). Git-ignored; rewritten on every run.
VITE_DATA_SOURCE=api
VITE_API_URL=$API_URL
VITE_WS_URL=$WS_URL
ENV

echo "iOS build will use:"
echo "  API: $API_URL"
echo "  WS:  $WS_URL"
echo "Reminder: \`docker compose up\` must be running, and the phone must be on the same Wi-Fi as this Mac."
echo

cd "$ROOT/apps/web"
pnpm exec vite build --mode ios
pnpm exec cap sync ios
pnpm exec cap run ios
