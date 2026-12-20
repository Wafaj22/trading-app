# syntax=docker/dockerfile:1
# Web app for docker compose: built for the API with same-origin URLs, served by nginx.
# No keys here: .env* never enters the build context (.dockerignore).

# ---- build ----
FROM node:24-bookworm-slim AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY apps/web/package.json apps/web/
COPY packages/contracts/package.json packages/contracts/
RUN pnpm install --frozen-lockfile --filter @trading/web...
COPY packages/contracts packages/contracts
COPY apps/web apps/web
# Empty VITE_API_URL / VITE_WS_URL: the app calls /api and /ws on its own origin.
ENV VITE_DATA_SOURCE=api
RUN pnpm --filter @trading/web build

# ---- serve ----
FROM nginx:1.27-alpine
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
EXPOSE 8080
