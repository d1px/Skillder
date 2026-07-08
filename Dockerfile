# syntax=docker/dockerfile:1
# Production image: builds the whole monorepo, then ships a single container that
# serves the API + realtime AND the built SPA on one port (CLIENT_DIST). Not used
# for local dev (see docker/server.dev.Dockerfile); this is what the deploy runs.

# ---------- build stage ----------
FROM node:22-alpine AS builder
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable
WORKDIR /app

# Install with the lockfile first (cached until a manifest changes).
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY server/package.json server/
COPY client/package.json client/
RUN pnpm install --frozen-lockfile

# Build server (tsup → server/dist) and client (vite → client/dist).
COPY . .
RUN pnpm build

# Produce a pruned, production-only server (deps + built dist), no dev tooling.
RUN pnpm --filter @skillder/server deploy --prod --legacy /prod

# ---------- runtime stage ----------
FROM node:22-alpine AS runtime
ENV NODE_ENV=production
# The server serves the SPA from here (same-origin, no CORS).
ENV CLIENT_DIST=/app/client/dist
WORKDIR /app

# Run as the built-in non-root user.
USER node

COPY --from=builder --chown=node:node /prod ./
COPY --from=builder --chown=node:node /app/client/dist ./client/dist

EXPOSE 4000
CMD ["node", "dist/server.js"]
