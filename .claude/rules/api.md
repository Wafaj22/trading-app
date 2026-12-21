---
paths:
  - "apps/api/**"
---

# Backend implementation rules

- Validate every request body, query, header (`X-Device-Id`) and WS frame with the contract schemas, and parse every response with its schema before sending it.
- Adapters return contract types and never import Knex. Repositories never import adapters. Routes and the gateway call services only.
- Each repository change that touches more than one table runs in one Knex transaction.
- Timestamps: epoch ms everywhere, except candle `t` (Unix seconds).
- Missing provider values stay `null`; never `0` or `""`.
- Provider keys come only from `config.ts`; never log them.
- Use pino for logs; include symbol counts, not prices, at info level.
