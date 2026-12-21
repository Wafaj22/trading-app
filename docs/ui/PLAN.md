# Frontend build plan

Generic UI first, then the business layer, then state and mocks, then screens. One step = one session = one commit, made at the end of the step. Work outside the steps (fixes, reviews, cleanups) is never committed by Claude: it suggests the commits and the user makes them.
Design: handed off from Claude Design into `docs/design/` (canvas for people: https://claude.ai/artifact/KF5V7TuFeWhTKv8AcizCZ5).

## Finding components in the design
Components are tagged `data-component` (plus `data-variant`, `data-part`, `data-base`); screen roots have `data-screen`. Search `docs/design/` for the name to find every variant. Untagged components are described in their step.

## 0. Scaffold and tooling
- pnpm workspace: `apps/web` (Vite + React + TS, Tailwind 4, shadcn, TanStack Query + Virtual, Zustand, Zod, lucide-react, lightweight-charts), `apps/api` (placeholder), `packages/contracts`.
- Root ESLint + Prettier, `pnpm -r` scripts, `.env.example`. Done when install, typecheck and lint pass. Commit `chore: monorepo tooling`.
- Then save the design handoff to `docs/design/`.

## 1. Foundation (tokens only)
- Tokens from `docs/ui/TOKENS.md` → `globals.css` `@theme`, same names as the design; shadcn variables mapped to them. Keyframes from the design as `--animate-*`, reduced motion, Inter, `tabular-nums`.
- `cn()` = `clsx` + tailwind-merge extended with the custom font sizes, shadows, easings, durations and animations.

## 2. UI primitives + dev gallery
- shadcn button, card, badge, skeleton, drawer, sonner, themed with tokens. Badge has one `neutral` variant (exchange tag).
- Dev-only `/dev/ui` gallery, never in production builds.
- `components/ui` never imports `contracts` or `mappers`.

## 3. Generic shared components (no finance knowledge)
- Feedback, async states, controls, layout (`TabBar`, `TopBar`, `ScreenScaffold`, `BottomSheet`, `ConfirmSheet`, …) and display bases (`Avatar`, `StatusPill`, `Banner`).
- Every variant in the gallery. Glass blur only on fixed chrome.

## 4. Business layer and formatting layer (no React)
- `packages/contracts`: Zod schemas and types, one file per feature. Endpoints, request/response types and error codes are defined in `packages/contracts/src/api.ts` (generated reference: `apps/api/openapi.json`).
- `apps/web/src/mappers/`: formatters (`numbers.ts`, `time.ts`, `missing.ts`) and pure mappers from contract types to display-ready view models. Missing values become "—". Components never format.
- **Tests:** `mappers/numbers.ts` and `time.ts`.

## 5. Domain shared components
- `MarketPill` (open, pre, after, closed), `ConnectionBadge`, `ConnectionBanner`, `SymbolAvatar`, `PriceChangeChip`, `StarButton`, `StockRow`, `MetricRow`.
- Props are view models, never raw numbers. All variants in the gallery.

## 6. Feature components (presentational)
- First commit: the remaining mappers (key stats, chart, search, devices), in `mappers/` or the feature's own `mappers/`.
- Components for stocks, detail, search, profile and splash, plus a generic `VirtualList` in `components/shared`.

## 7. Core, stores, hooks, providers
- `core/`: transport, `api-client` (`X-Device-Id`), `ws-client` (backoff, resubscribe), lifecycle, preferences.
- Price store (newer prices only) read with `usePrice(symbol)`; one WebSocket.
- Shared hooks (`useConnectionState`, `useMarketStatus`, `useVisibleSubscriptions` ≤ 30, …) and `providers.tsx`.
- **Tests:** price store, watchlist and visible-subscription hooks.

## 8. Mock data
- Every mock response is a contract type parsed with its schema; no `if (mock)` outside `core/`.
- `_mocks/fixtures/stocks.json` is the one catalogue (design's 18 stocks, then a few hundred real tickers); the backend seeds from it too.
- Behaves like the API: cursor pages, search, link errors, a fake socket ticking subscribed symbols while the market is open. Scenario presets + ScenarioPanel.

## 9. App shell, router, Capacitor
- Routes `/stocks`, `/stocks?view=watchlist`, `/stocks/:symbol?range=1D`, `/profile`, and `/dev/ui` in dev. Splash, router `<Link>`, ScenarioPanel overlay in dev.
- Capacitor: safe areas, status bar, keyboard, back button, lifecycle. Checked on iOS in mock mode.

## 10–14. Screens (containers + hooks), one per step
- 10 `StockListScreen` · 11 `StockDetailScreen` · 12 `WatchlistScreen` · 13 `SearchSheetView` · 14 `ProfileScreen` + `UnlinkSheet`.
- Route-level containers are `*Screen.tsx`; smaller containers are `*View.tsx`. Each screen's states are under its `data-screen` name in `docs/design/`.

## 15. Multi-tab leader and page close (web only)
- One leader tab (Web Locks, `BroadcastChannel` fallback) runs the socket and broadcasts prices, connection state and watchlist changes; followers send their subscriptions to it. Native is always the leader.
- On `pagehide` the leader closes the socket and releases the lock. Checked by hand with several tabs.

## 16. Error boundaries
- Generic `ErrorBoundary` in `components/shared`; route `errorElement`s keep the tab bar, plus an app-wide fallback.
- Section boundaries around the chart, key stats and search content, reusing `ErrorBlock`. Checked by hand with dev crash toggles.

## 17. Connect (after the backend)
- `VITE_DATA_SOURCE=api`, checked on web and devices. Tests stay on mocks.
