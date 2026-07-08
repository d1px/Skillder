# Skillder

Swipe. Match. Trade skills. — a Tinder-style peer-to-peer skill exchange platform. Users list
skills they can **teach** and skills they **want**, swipe on other profiles, match on mutual
likes, chat in real time, schedule sessions, and review each other.

> Work in progress — built in vertical slices. See [docs/journal](docs/journal) for a
> phase-by-phase log of what exists and why.

## Stack

- **Client** — React 19, Vite, TypeScript (strict), Tailwind CSS v4, shadcn/ui, Zustand,
  TanStack Query, React Router v7, Motion, Socket.io client
- **Server** — Node 22, Express 5, TypeScript (strict), Mongoose, Zod, Socket.io, Pino
- **Infra** — pnpm workspaces, Docker Compose (MongoDB + Mailpit), GitHub Actions

## Quick start

```bash
# 1. Install dependencies (Node >= 22 required)
pnpm install

# 2. Copy env templates
cp server/.env.example server/.env

# 3a. Full dev stack in Docker (API + MongoDB + Mailpit), plus the client on the host
pnpm compose          # terminal 1 — API on :4000, Mailpit UI on :8025
pnpm --filter @skillder/client dev   # terminal 2 — app on :5173

# 3b. …or infra in Docker, both apps on the host
pnpm dev:infra
pnpm dev

# No Docker? Boot an ephemeral MongoDB instead of `pnpm dev:infra`:
pnpm --filter @skillder/server dev:db

# 4. Populate demo data (users, listings)
pnpm seed
```

## Demo accounts

`pnpm seed` creates the prototype cast plus these documented accounts
(password for every seeded account: **`skillder123`**):

| Email                  | Role / plan  |
| ---------------------- | ------------ |
| `admin@skillder.app`   | Admin        |
| `user@skillder.app`    | Free user    |
| `premium@skillder.app` | Premium user |

## Repository layout

| Path                | What lives there                                            |
| ------------------- | ----------------------------------------------------------- |
| `client/`           | React app                                                   |
| `server/`           | Express 5 API (routes → controllers → services → models)    |
| `packages/shared/`  | TypeScript types shared between client and server           |
| `docker/`           | Compose files and Dockerfiles                               |
| `docs/journal/`     | The learning journal — one entry per build phase + file map |
| `design-prototype/` | The original static design prototype (reference only)       |

## Scripts (repo root)

| Command          | Does                                        |
| ---------------- | ------------------------------------------- |
| `pnpm dev`       | Run client + server dev servers in parallel |
| `pnpm compose`   | Full dev stack in Docker                    |
| `pnpm lint`      | ESLint across the monorepo                  |
| `pnpm typecheck` | `tsc --noEmit` in every package             |
| `pnpm test`      | Vitest suites in every package              |
| `pnpm build`     | Production builds                           |

## Deployment

Production ships as **one Docker container** (`Dockerfile`) that serves the API,
realtime, and the built SPA on a single port; MongoDB is external (Atlas). A
Render Blueprint (`render.yaml`) is included. Full steps, env vars, and trade-offs
are in [docs/deployment.md](docs/deployment.md).
