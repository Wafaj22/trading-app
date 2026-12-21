# CLAUDE.md

Monorepo: `apps/web` (React + Vite + Capacitor), `apps/api` (Node + Fastify), `packages/contracts` (Zod). Frontend plan: `docs/ui/PLAN.md`. Backend design: `docs/api/BACKEND.md`.

## How to work
- One plan step per session: plan, build, check, commit once with only the step's files, report, stop.
- Outside a plan step, never `git add` / `git commit`; suggest commits instead. Never `git push` or rewrite history.
- Read only what the step names. If the step, docs and design disagree, ask.
- Before planning or creating files in `apps/web/`, `packages/` or `apps/api/`, read `.claude/rules/web.md`, `packages.md` or `api.md` (plus `docs/api/BACKEND.md` for the backend).

## Web architecture (`apps/web/src/`)
- Stack: Tailwind 4 + shadcn/ui, TanStack Query + Virtual, Zustand, Lightweight Charts v5, lucide-react.
- Folders: `components/ui` (shadcn), `components/shared` (generic, incl. `RouterLink`), `components/domain`, `features/<feature>/` (`*Screen.tsx` / `*View.tsx` containers at the root; `components/`, `hooks/`, `mappers/`, `index.ts`), `features/app/` (tab bar, back button), `mappers/` (shared mappers + formatters `numbers.ts`, `time.ts`, `missing.ts`), `core/`, `stores/`, `hooks/` (used by 2+ features), `_mocks/` (dev only: mock server, fixtures, `scenario-panel/`), `routes.ts`, `router.tsx`, `test/`.
- Layers: components (props + local UI state) → containers (hooks only, no styling) → hooks (data and logic, no JSX) → `core/` (API client, WebSocket, lifecycle).
- Only `core/` and hooks import the API client, WebSocket client, price store or `_mocks/` (plus the scenario panel hook). `core/` loads `_mocks/` only by dynamic `import()`; `_mocks/` imports only types from `core/`.
- Code used by 2+ features moves to the shared folders (`components/shared` or `domain`, `hooks/`, `mappers/`); containers stay in their feature.
- A feature's `index.ts` exports only what others use. Outside a feature import `@/features/<name>` only; inside, relative imports (ESLint-enforced).
- Dependencies: `router.tsx` → features → shared folders → `core/`, `stores/` → `packages/`. Shared folders, `core/` and `stores/` never import features. Feature-to-feature imports only through the public API, no cycles; prefer moving code out (today only `watchlist` → `stocks` for `StockRowView`).
- Formatting: mappers turn contract data into display-ready view models with the `mappers/` formatters; one-feature mappers live in that feature. Components never format numbers, prices, dates or missing values. Input masks (device ID) live next to their input.
- `packages/` are pure TypeScript. Generic UI never imports `contracts` or `mappers`.
- File names: PascalCase for components, camelCase for hooks and functions, kebab-case for mappers and other modules. Export only what another file uses.
- Design tokens only, defined in `globals.css` `@theme` (no `tailwind.config.ts`); no raw hex or arbitrary values elsewhere.
- Data source: `VITE_DATA_SOURCE=mock` or `api`; both follow `packages/contracts`.

## Backend (`apps/api`)
- REST + one WebSocket gateway, SQLite (Knex + better-sqlite3). Layers: routes / gateway → services → adapters (behind ports) and repositories (see `api.md`).
- `packages/contracts` is the API definition: match it and the web mocks exactly; routes take method and path from `api`. A contract change needs my OK and its own `contracts` commit.
- Backend code stays in `apps/api/`; env in the root `.env` / `.env.example`; root `docker-compose.yml` runs API + web.
- After changing contracts, run `pnpm --filter @trading/api openapi` and commit `apps/api/openapi.json`.

## Checks
- `pnpm typecheck && pnpm lint` every step; tests only where the step says. If a check fails twice for the same reason, stop and report.
- Unit tests cover only the price store, the watchlist and visible-subscription hooks, and `mappers/numbers.ts` / `time.ts`; none for `_mocks/`.

## Commits
- Message: the step's, else `<type>(<scope>): <summary>` with scope `ui`, `api`, `contracts` or `repo`. Review fixes get their own `fix(<scope>): …`.
- For each suggested commit, show its `git add` with the exact files; each commit builds on its own and leaves out the user's unrelated changes.
