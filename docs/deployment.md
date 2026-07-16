# Deployment runbook

Skillder ships as **one Docker container** that serves the API, the Socket.io
realtime layer, and the built React SPA on a single port — same-origin, so there's
no CORS and the refresh cookie behaves exactly as in dev. MongoDB is external
(MongoDB Atlas).

```
            ┌───────────────────────────────────────────┐
  browser → │  Express (Node 22)                         │ → MongoDB Atlas
            │   /api/*        → API + auth               │
            │   /socket.io    → realtime                 │
            │   /uploads/*    → local avatars (fallback) │
            │   /* (GET)      → SPA (client/dist)         │
            └───────────────────────────────────────────┘
```

## How the single container is built

`Dockerfile` (repo root) is a two-stage build:

1. **builder** — `pnpm install --frozen-lockfile`, then `pnpm build` (tsup →
   `server/dist`, vite → `client/dist`), then `pnpm --filter @skillder/server
deploy --prod` to produce a pruned, production-only server.
2. **runtime** — copies the pruned server + `client/dist`, runs as the non-root
   `node` user, and starts `node dist/server.js` with `CLIENT_DIST` pointed at the
   built SPA.

When `CLIENT_DIST` is set the server mounts the SPA (`server/src/app.ts`): hashed
assets are served directly with a long cache, and any non-`/api` GET falls back to
`index.html` so client-side routes survive deep links and refreshes.

## Required environment

| Variable            | Required     | Notes                                                                 |
| ------------------- | ------------ | --------------------------------------------------------------------- |
| `NODE_ENV`          | yes          | `production` — enables `trust proxy`, `secure` cookies, fail-fast DB. |
| `MONGO_URI`         | yes          | MongoDB Atlas connection string (a secret).                           |
| `JWT_ACCESS_SECRET` | yes          | ≥32 chars. The app refuses to boot in prod with the dev fallback.     |
| `PORT`              | injected     | The platform sets it; the server listens on `process.env.PORT`.       |
| `CLIENT_DIST`       | set by image | Path to `client/dist` (the Dockerfile sets it).                       |
| `CLIENT_ORIGIN`     | optional     | The service's own URL. Same-origin, so CORS is effectively a no-op.   |
| `CLOUDINARY_URL`    | recommended  | Avatar storage — container disks are ephemeral, so prefer Cloudinary. |
| `STRIPE_SECRET_KEY` | optional     | Swaps the mock billing provider for Stripe.                           |

Never commit real values — `.env` files are gitignored; secrets go in the
platform's dashboard.

## Deploy to Render (Blueprint)

`render.yaml` describes the service. Steps:

1. Create a **MongoDB Atlas** cluster; copy its connection string.
2. Push this repo to GitHub.
3. Render → **New → Blueprint** → pick the repo. It reads `render.yaml`.
4. Set the `sync: false` secrets in the dashboard: `MONGO_URI` (Atlas) and
   `CLIENT_ORIGIN` (the service's `https://…onrender.com` URL). `JWT_ACCESS_SECRET`
   is generated automatically.
5. Deploy. Render builds the Dockerfile, health-checks `GET /api/health`, and
   routes traffic once it returns `200`.

Any Docker host works the same way:

```bash
docker build -t skillder .
docker run -p 4000:4000 \
  -e NODE_ENV=production \
  -e MONGO_URI="mongodb+srv://…" \
  -e JWT_ACCESS_SECRET="$(node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))")" \
  skillder
```

## Health check & readiness

`GET /api/health` returns process uptime and live DB connectivity:

```json
{ "status": "up", "uptime": 12.3, "db": "connected", "timestamp": "…" }
```

Point the platform's health check at it; `db: "disconnected"` means the container
is up but Mongo isn't reachable yet.

## Seeding production

The seed **refuses to run when `NODE_ENV=production`** (`runSeed` throws). To
populate a fresh demo database, run the seed against the Atlas URI from a trusted
machine with `NODE_ENV` unset:

```bash
MONGO_URI="mongodb+srv://…" pnpm seed
```

## Deploy to Railway (PaaS — module-aligned)

Railway runs the same Docker container, straight from GitHub — the exact
"connect repo → Variables tab → deploy → Observability" flow the CMS22204
deployment lecture walks through:

1. railway.app → **New Project → Deploy from GitHub repo** → pick this repo.
   Railway detects the root `Dockerfile` and builds it (no config file needed).
2. **Variables** tab: `NODE_ENV=production`, `MONGO_URI` (Atlas string),
   `JWT_ACCESS_SECRET` (32+ chars), `CLIENT_ORIGIN` (the service's own URL) —
   plus `CLOUDINARY_URL`/`SMTP_URL` as desired. Railway injects `PORT`.
3. **Settings → Networking → Generate Domain** to get the public
   `https://….up.railway.app` URL; set the health check path to `/api/health`.
4. Deploy. Every push to `main` redeploys; **Observability** streams logs.
   Railway keeps the old container serving until the new one is healthy —
   blue-green in miniature, same as Render.

Railway's MongoDB template also works in place of Atlas: add it as a service
and point `MONGO_URI` at its connection string (private networking keeps the
database off the public internet).

### The Vercel split (frontend on Vercel) — and its trade-off

The lecture pairs Vercel (frontend) with Railway (backend). Skillder's client
is a static Vite build, so Vercel _can_ host it (`pnpm --filter
@skillder/client build`, output `client/dist`) — but the app is designed
same-origin, and splitting origins has two real costs:

1. **The refresh cookie is `SameSite=Strict`** — a `vercel.app` frontend
   calling a `railway.app` API is cross-site, so the cookie never rides along
   and sessions can't persist without weakening the cookie to `SameSite=None`.
2. **Socket.io** needs its own cross-origin config, and Vercel's proxy
   rewrites don't carry WebSocket upgrades.

The workable Vercel setup is therefore a **proxy**, not a cross-origin call:
a `vercel.json` with a rewrite of `/api/*` (and `/uploads/*`) to the Railway
URL keeps the browser same-origin for HTTP; realtime falls back to polling.
That's demoable, but the single Railway container is the better engineering
answer — and explaining _why_ is itself deployment-lecture material (see
`docs/lecturer-alignment.md` §6).

### IaaS bonus (EC2)

The "any Docker host" commands above are the EC2 path verbatim: provision an
instance, install Docker, `docker build` + `docker run -p 80:4000 …` with the
same environment variables. Everything PaaS did for you — TLS, health checks,
redeploys, log aggregation — becomes your job, which is precisely the
PaaS-vs-IaaS contrast from the lecture.

## Notes & trade-offs

- **Uploads on disk are ephemeral.** Without `CLOUDINARY_URL`, avatars live on the
  container filesystem and vanish on redeploy. Set Cloudinary for anything real.
- **Suspension lag.** Access tokens live 15 minutes; a suspended user's live
  session ends at its next refresh (see journal 11). Shorten `ACCESS_TOKEN_TTL_SEC`
  to tighten the window.
- **No Docker on the dev machine.** The image is built by the deploy platform / CI;
  the single-container serving path itself is covered by `tests/deployment.test.ts`
  and was verified locally by running the built server with `CLIENT_DIST` set.
