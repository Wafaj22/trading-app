---
paths:
  - "packages/**"
---

# Shared packages implementation rules

- `contracts`: Zod schemas and inferred types only; one file per feature; `api.ts` maps every endpoint. All timestamps are epoch milliseconds; candle `t` is Unix seconds.
- Export everything from `src/index.ts`.
