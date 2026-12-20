# syntax=docker/dockerfile:1
# Build from the repository root (the API needs packages/contracts and the catalogue fixture):
#   docker build -f apps/api/Dockerfile -t trading-api .
#   docker compose up --build   (root docker-compose.yml, env_file: .env)
# Every start runs the migrations and seeds the catalogue (idempotent).

# ---- deps: production dependencies, native better-sqlite3 build ----
FROM node:24-bookworm-slim AS deps
WORKDIR /app
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/contracts/package.json packages/contracts/
RUN pnpm install --frozen-lockfile --prod --filter @trading/api...

# ---- runtime ----
FROM node:24-bookworm-slim
ENV NODE_ENV=production \
    DB_PATH=/data/trading.db \
    PORT=8080
WORKDIR /app
COPY --from=deps /app /app
COPY tsconfig.base.json ./
COPY packages/contracts/src packages/contracts/src
COPY apps/web/src/_mocks/fixtures/stocks.json apps/web/src/_mocks/fixtures/stocks.json
COPY apps/api/tsconfig.json apps/api/
COPY apps/api/src apps/api/src
RUN mkdir -p /data && chown node:node /data
VOLUME /data
USER node
WORKDIR /app/apps/api
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node_modules/.bin/tsx", "src/server.ts"]
