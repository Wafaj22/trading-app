# Trading API (`apps/api`)

REST and WebSocket backend for the trading app, built to `packages/contracts`. Node + TypeScript, Fastify, SQLite. 

Market data comes from the free plans of Alpaca (prices, charts, live trades) and Finnhub (key stats). Design and decisions: `docs/api/BACKEND.md`.

## Setup

Copy the root `.env.example` to `.env` at the repo root and add your keys:

| Variable                             | Default             |                                                           |
| ------------------------------------ | ------------------- | --------------------------------------------------------- |
| `ALPACA_KEY_ID`, `ALPACA_SECRET_KEY` | required            | Alpaca free plan (IEX feed)                               |
| `FINNHUB_API_KEY`                    | required            | Finnhub free plan                                         |
| `DB_PATH`                            | `./data/trading.db` | SQLite file, created on first start                       |
| `PORT`                               | `8080`              | HTTP and WebSocket (`/ws`)                                |
| `CORS_ORIGIN`                        | empty               | Comma-separated web origins (Capacitor is always allowed) |
| `TRUST_PROXY`                        | `false`             | `true` behind a reverse proxy                             |
| `LOG_LEVEL`                          | `info`              |                                                           |

## Run

```sh
pnpm install
pnpm --filter @trading/api dev     # :8080, migrates and seeds on start
```

To use it from the web app, set `VITE_DATA_SOURCE=api`, `VITE_API_URL=http://localhost:8080`, `VITE_WS_URL=ws://localhost:8080/ws` and `CORS_ORIGIN=http://localhost:5173` in `.env`.

## API

- Endpoints and error codes: `packages/contracts/src/api.ts`.
- OpenAPI: `apps/api/openapi.json`. Regenerate it after changing the contracts with `pnpm --filter @trading/api openapi`.
- `GET /health` for health checks.

## Docker

```sh
docker compose up --build    # from the repo root
```

Data is kept on the `/data` volume. In production, serve it behind HTTPS and set `TRUST_PROXY=true`.
