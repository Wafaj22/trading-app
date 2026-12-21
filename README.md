# Atlas trading app

A mobile-first stock app with live prices: stock list, stock detail and a watchlist shared across devices.
Web app (React) and iOS/Android shell (Capacitor), with a thin Node.js backend.

## Features

- **Stock list:** a few hundred US stocks, infinite scroll, exchange filter, live prices for the rows on screen.
- **Search:** by symbol or name, with exchange and trading-flag filters.
- **Stock detail:** price chart (1D, 1W, 1M, 3M, 1Y, 5Y), live price, key stats (valuation, 52-week range, volume, dividends).
- **Watchlist:** star a stock to add it. Link devices with a device ID to share one watchlist.
- **Market status and connection:** market phase pill (open, pre, after, closed), Live / Connecting… / Offline badge, last prices kept when offline.

## Stack

| Part | Tech |
| --- | --- |
| Web | React 19, Vite, TypeScript, Tailwind 4, shadcn/ui, TanStack Query + Virtual, Zustand, Lightweight Charts |
| Mobile | Capacitor (iOS, Android) |
| API | Node.js, Fastify (REST), `ws` (WebSockets), SQLite via Knex |
| Contracts | Zod schemas shared by web and API; `apps/api/openapi.json` is generated from them |
| Deploy | Docker compose: API + nginx (serves the web app, proxies `/api` and `/ws`) |

## Repo structure

```
apps/web            React app + Capacitor (ios/, android/)
apps/api            Fastify REST API + WebSocket gateway
packages/contracts  Zod schemas and the API definition (single source for web and API)
docs/               Design hand-off and build plan
```

The API reference is `packages/contracts/src/api.ts` and `apps/api/openapi.json`.

## Quick start (Docker)

```sh
cp .env.example .env      # add the three keys (see "API keys")
docker compose up --build
```

Open <http://localhost:8080>. The API seeds the stock catalogue on start; `docker compose down -v` resets the database.

**No keys?** Run the app on in-browser mock data instead (Node 24 + pnpm):

```sh
pnpm install && pnpm dev:mock   # http://localhost:5173, scenario panel to switch market states
```

## Other ways to run

| Command | What |
| --- | --- |
| `pnpm dev` | API on :8080 + web on :5173 (keys needed) |
| `pnpm ios` | iPhone on the same Wi-Fi, against a running API ([`scripts/ios.sh`](scripts/ios.sh)) |
| `pnpm ios:mock` | iPhone on mock data, no API |
| `pnpm typecheck && pnpm lint && pnpm test` | Checks |

## API keys (free)

- **Alpaca** (<https://app.alpaca.markets>, Paper trading → API keys): `ALPACA_KEY_ID`, `ALPACA_SECRET_KEY`. Prices, live trades, chart history, market clock.
- **Finnhub** (<https://finnhub.io/register>): `FINNHUB_API_KEY`, used for key stats.

Keys stay on the server.

## Known limitations

- **IEX feed only:** Alpaca's free feed covers one exchange, not the consolidated tape, so prices and volumes can differ slightly from other sites.
- **Live symbols are rate-limited by Alpaca:** the free plan streams max 30 symbols at once, shared by all users, so only the rows on screen get live updates.
- **Market hours:** live updates arrive only while the US market is open.
- **Android:** not tested on a real device.
- **Placeholders:** stock logos are initials, and the app ID `com.atlas.trading` must change before publishing.
