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

## Features

| Area          | What ships                                                                              | Journal |
| ------------- | --------------------------------------------------------------------------------------- | ------- |
| Auth          | JWT access + rotating refresh cookies, reuse detection, suspension-aware login          | 03, 11  |
| Profiles      | 5-step onboarding wizard, post-signup editing, avatar uploads (Cloudinary/disk seam)    | 04, 14  |
| Listings      | Public browse with owner-aware filters/search/sort, listing detail with live reputation | 05      |
| Matching      | Tinder-style swipe deck (drag physics), daily limits, canonical-pair matches            | 06      |
| Chat          | Real-time 1:1 messaging — typing, presence, read receipts, unread badges                | 07      |
| Sessions      | Propose → accept → complete state machine, reviews that recompute ratings, endorsements | 08      |
| Premium       | Mock-provider subscriptions behind a Stripe-ready seam, "see who liked you" gating      | 09      |
| Admin         | Role-gated console: platform stats, user suspension (soft-ban), listing moderation      | 11      |
| Notifications | Persistent bell feed + live socket badge, transactional email (welcome, match)          | 13      |
| Deployment    | Single-container Docker image (API + realtime + SPA), Render blueprint, health checks   | 12      |

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    SPA["React 19 SPA<br/>TanStack Query · Zustand"]
  end

  subgraph Server["Express 5 (Node 22) — one container in production"]
    API["REST /api/*<br/>routes → controllers → services"]
    IO["Socket.io<br/>presence · chat · notifications"]
    STATIC["SPA + /uploads static serving<br/>(CLIENT_DIST, prod only)"]
  end

  subgraph Seams["Env-gated provider seams"]
    UP["Uploads<br/>Cloudinary ⇄ disk"]
    PAY["Payments<br/>Stripe ⇄ mock"]
    MAIL["Email<br/>SMTP ⇄ log"]
  end

  DB[(MongoDB<br/>Mongoose)]

  SPA -- "fetch (ApiEnvelope)" --> API
  SPA <-- "typed events" --> IO
  SPA --> STATIC
  API --> DB
  API --> Seams
  IO --- API
```

Shared TypeScript contracts (`packages/shared`) are imported by both apps —
schemas validate on the server and drive the client forms, so the two sides
cannot drift.

## Quick start

One command (after adding the alias below once):

```bash
skillder            # starts DB + API + client, seeds if fresh, opens the app
skillder stop       # shuts everything down
# alias (add to ~/.zshrc): alias skillder='"<path-to-repo>/scripts/skillder.sh"'
```

Or manually:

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
are in [docs/deployment.md](docs/deployment.md); account setup for Render/Atlas,
OAuth and Stripe lives in [docs/launch-checklist.md](docs/launch-checklist.md).

Presenting it? The face-to-face walkthrough lives in
[docs/demo-script.md](docs/demo-script.md).
