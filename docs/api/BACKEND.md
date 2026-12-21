# Backend (apps/api)

The backend replaces the in-process mock (`apps/web/src/_mocks/`) as a drop-in: same endpoints, same shapes, same behaviour. The web app switches with `VITE_DATA_SOURCE=api`.

## Sources of truth (in this order)
1. `packages/contracts`: `api.ts` (every endpoint, request, response, error code) and `ws.ts` (frames). Match exactly. Do not change contracts unless something is impossible; then stop and ask.
2. `apps/web/src/_mocks/`: reference behaviour (paging, search, filters, link rules, ticks, 30-symbol limit, errors).
3. This document.

## Scope
US equities only. A bounded catalogue of a few hundred stocks. Market data from Alpaca's free plan (IEX feed: one exchange, so prices and volumes can differ from consolidated data; max 30 streamed symbols shared by all users). Key stats from Finnhub. Provider keys stay on the server.

## Stack
Node + TypeScript, Fastify (REST) + one WebSocket server (`ws`), SQLite via Knex + better-sqlite3 (synchronous; fine for one instance), Zod (from `packages/contracts`), pino logs. Docker (Debian-slim, multi-stage, `apps/api/Dockerfile`) with a volume for SQLite. Backend code stays inside `apps/api/`; the environment lives in the root `.env` and `.env.example`, and `docker-compose.yml` at the root runs the API and the web app together.

## Layers (simplified hexagonal)
```
routes (REST) + websocket gateway
        ↓
     services
   ↓          ↓
adapters    repositories
(Alpaca,    (Knex queries)
 Finnhub)
```
- Routes and the gateway call services only. Services combine adapters and repositories.
- Adapters never touch the database; repositories never call providers.
- Ports exist for the providers only. Adapters normalise provider data and return contract types, validated with Zod.

## Folders (`apps/api/src/`)
| Folder / file | Purpose |
|---|---|
| `app.ts`, `composition-root.ts` | Fastify app; wiring of adapters, repositories, services, routes, gateway |
| `server.ts` | HTTP + WS startup, graceful shutdown |
| `config.ts` | Zod-validated env: `ALPACA_KEY_ID`, `ALPACA_SECRET_KEY`, `FINNHUB_API_KEY`, `DB_PATH`, `PORT`, `CORS_ORIGIN` |
| `db/` | `knex.ts`, `migrations/` (stocks, watchlists, watchlist_items, devices), `seeds/` |
| `ports/` | `MarketDataProvider`, `MarketStream`, `MetricsProvider` |
| `adapters/alpaca/`, `adapters/finnhub/` | provider implementations |
| `repositories/` | `stocks`, `watchlist` (Knex query modules) |
| `services/` | `MarketService`, `LiveFeedService`, `WatchlistService`, shared `errors` and `prices` |
| `lib/` | `ttl-cache` (in-memory cache with expiry), `attempt-limiter` (link rate limit), `http` (provider deadline), `market-time` (ET helpers) |
| `routes/` | `stocks`, `market`, `watchlist`, `devices`, `health` |
| `websocket/MarketWsGateway.ts` | client subscriptions, price forwarding, ping/pong |

## Ports
```ts
interface MarketDataProvider {          // Alpaca
  getLatestPrices(symbols: string[]): Promise<StockPrice[]>;   // snapshots
  getBars(symbol: string, timeframe: Timeframe, from: number, to: number): Promise<Candle[]>;
  getClock(): Promise<MarketStatus>;
}
interface MarketStream {                // Alpaca
  connect(): void;
  close(): void;
  subscribe(symbols: string[]): void;
  unsubscribe(symbols: string[]): void;
  onTrade(cb: (t: Trade) => void): () => void;
  onConnectionChange(cb: (connected: boolean) => void): () => void;
}
interface MetricsProvider {             // Finnhub
  getMetrics(symbol: string): Promise<StockMetrics | null>;
}
```

## Upstream endpoints
| Need | Endpoint | When |
|---|---|---|
| Latest prices | `GET /v2/stocks/snapshots?symbols=…&feed=iex` | Batched: catalogue page rows, detail |
| History | `GET /v2/stocks/{symbol}/bars?feed=iex` | Detail open or range change |
| Live | `wss://stream.data.alpaca.markets/v2/iex`, `trades` only | On-screen symbols, max 30 |
| Market phase | `GET /v3/clock?markets=NYSE` | Cached 60 s |
| Key stats | Finnhub `GET /stock/metric?symbol=…&metric=all` | Once per stock, cached until end of day |

## Data and storage
- Tables: `stocks` (symbol PK, position, name, exchange, tradable, fractionable, shortable, marginable), `watchlists` (id, created_at, updated_at), `watchlist_items` (watchlist_id FK, symbol FK, added_at, UNIQUE(watchlist_id, symbol)), `devices` (device_id PK `XXXX-XXXX`, watchlist_id FK, device_name, platform, created_at). WAL mode, foreign keys on.
- Seed: start from `apps/web/src/_mocks/fixtures/stocks.json` (keep one source; a real Alpaca assets sync can replace it later). No status/delisted field.
- Catalogue order follows the mock: `stocks.position` is filled from the fixture order and the list is ordered by it. With `q`, rows are ranked first (exact symbol 0, symbol prefix 1, name match 2), then by position. `cursor` = last symbol; the server looks up its position (and its rank for a search). `q` matches symbol prefix or name (`LIKE`), exchange and flag filters (the web sends `tradable=true`), `limit` defaults to 50 and is capped at 50 without an error. Each page includes prices from one batched snapshot call. Symbols may contain a dot (BRK.A). Use the contracts' query/symbol validation.
- Watchlist items have the `StockListItem` shape (stock + `price | null`).

## Prices
- `StockPrice` per contract (includes `currency`). Starting prices from snapshots (`latestTrade.p`, `prevDailyBar.c`, `dailyBar.v`, times in epoch ms).
- Live trades update price and `updatedAt`, change and percent recomputed against `previousClose`, only while the market is open.
- A price is accepted only if its `updatedAt` is the same or newer than the stored one.
- Known limit: snapshots are not split-adjusted.
- Stale snapshots: if the latest trade is more than 30 days old, the symbol has no price (`price: null`), as with a missing snapshot. Example: BRK.A on IEX (last trade in 2022).

## Market status
- Alpaca `/v3/clock` reports the session directly: `pre` → PRE, `core` → OPEN, `post` → AFTER, `overnight` and `closed` → CLOSED. Return `MarketStatus` { phase, isMarketDay, nextChangeAt }. Cache 60 s, or until `nextChangeAt` if that comes first.

## WebSocket gateway and live feed
- Client → server: `subscribe.visible` { detail, visible } (max 30, Zod). Server → client: `price` { price } per trade (the client batches per frame) and `upstream` { connected } when the Alpaca connection changes.
- `LiveFeedService`: one upstream Alpaca connection (auth before subscribe, reconnect with backoff), an active set of at most 30 symbols ordered by last request time (LRU: a requested symbol moves to the front; when full, the least recently requested is evicted), changes sent upstream as one subscribe/unsubscribe, latest price per symbol.
- Forward each trade only to clients subscribed to that symbol. Drop a client's symbols when it disconnects. `ws` ping/pong to detect dead sockets.
- Clients reconnect with backoff and resend their subscription; they close the socket after 10 s hidden.

## Devices and watchlist
- `POST /api/devices` { deviceName, platform } → { deviceId }: create a unique `XXXX-XXXX` ID and an empty watchlist.
- Every other request identifies the device by the `X-Device-Id` header.
- No header: `GET /api/watchlist` returns an empty list; every other device endpoint answers 400 (`INVALID_BODY`, the contract's validation error).
- Unknown ID in a valid format: the server creates that device ("Unknown device", platform `web`) with an empty watchlist and logs it at info level. (A browser that used the mock keeps its mock ID and never re-registers.)
- `GET /api/devices` → `DevicesResponse` { thisDevice, linked, watchlistCount }.
- `POST /api/devices/link` { deviceId } → `DevicesResponse`; 404 unknown ID; 400 own ID. In one transaction: move the caller to the target's watchlist; delete the caller's old watchlist if no other device uses it. Linking a device that already shares the list just returns `DevicesResponse`.
- `linked` = the other devices that share the caller's watchlist.
- `DELETE /api/devices/:deviceId` → `DevicesResponse`: move that device to a new empty watchlist, in one transaction. 404 unless it is another device sharing the caller's watchlist.
- Watchlist `GET`, `PUT /items/:symbol`, `DELETE /items/:symbol` → `WatchlistResponse` { items, updatedAt }; idempotent; symbol must exist in `stocks`.
- Rate-limit link attempts per IP and per device (IDs are short), with a short lockout after repeated 404s.

## Key stats (Finnhub → contract)
| Contract | Finnhub |
|---|---|
| marketCapitalization | marketCapitalization (millions USD) × 1e6 → USD |
| peTTM, epsTTM, pbAnnual, beta | same names |
| weekHigh52, weekLow52, weekPriceReturnDaily52 | 52WeekHigh, 52WeekLow, 52WeekPriceReturnDaily |
| tenDayAverageTradingVolume, threeMonthAverageTradingVolume | 10DayAverageTradingVolume, 3MonthAverageTradingVolume (millions) × 1e6 → shares |
| dividendYieldIndicatedAnnual, netProfitMarginTTM | same names (already percentages) |
Check these names against `packages/contracts/src/stock-detail.ts`; the contract wins. Missing values stay `null`. Units follow the mock (full USD and full shares; other fields as Finnhub gives them).

## Charts
| Range | Timeframe |
|---|---|
| 1D | 5Min |
| 1W | 1Hour |
| 1M | 1Day (about 22 candles, as the mock) |
| 3M | 1Day |
| 1Y | 1Day |
| 5Y | 1Week |
Candle `t` in Unix seconds. Intraday bars are kept if they overlap 09:30–16:00 ET. The 1W hourly bars are aligned on the hour, so each day's first bar starts at 9:00 and includes 30 minutes of pre-market (7 bars a day, as the mock). Accepted. When closed, 1D returns the last session. Empty ranges return an empty list (the UI shows an empty state).

## Caching
| Data | Where | TTL |
|---|---|---|
| Market clock | ttl-cache | 60 s, or until `nextChangeAt` if sooner |
| History (`symbol:range`) | ttl-cache | 60 s for 1D, 5 min for 1W, 1 h for longer ranges |
| Finnhub metrics | ttl-cache | until end of day |
| Latest prices | LiveFeedService | updated by trades |

## Errors and security
- Provider call fails → API error with the contract's error code; the UI shows Try again. Auth errors are not retried; transient errors retry with backoff. Each provider operation (retries and pages included) has one overall deadline of 8 s; past it the API answers 502 `UPSTREAM_ERROR`.
- Zod validation on every request and WS frame; responses parsed with the contract schemas.
- Keys only in env. HTTPS/WSS in production. CORS for the web origin and Capacitor origins (`capacitor://localhost` on iOS, `https://localhost` on Android).
- `GET /health` → { ok, upstreamConnected, subscribedSymbols }.

## Manual check
- one run against real Alpaca and Finnhub in market hours; scroll for 30 s with no symbol-limit error.

## Deliverables
Code, migrations, seed, Dockerfile, the API variables in the root `.env.example`, `apps/api/README.md` (env, seed, run, IEX note, `apps/api/openapi.json` generated from the contracts with `@asteasolutions/zod-to-openapi` by `pnpm --filter @trading/api openapi`; not served by the API).
