# 01 — Scaffolding the monorepo

> **Phase goal:** an empty-but-professional foundation. One command installs everything,
> one command checks everything, and a walking skeleton proves the whole pipeline:
> browser → Vite proxy → Express 5 → (Mongo) → back as a typed JSON envelope.

---

## What was built

- A **pnpm workspace** with three packages: `client` (React 19 + Vite), `server`
  (Express 5), and `packages/shared` (TypeScript types both sides import).
- The **server spine**: validated env config, Pino logging, a Mongo connection that
  retries, one health route, a NoSQL-injection guard, and a single error handler that
  formats every failure the same way.
- The **client skeleton**: a status splash that calls `/api/health` through TanStack
  Query and renders API/DB status chips.
- **Quality gates**: strict TypeScript, ESLint (typed rules), Prettier, Husky
  pre-commit, and a GitHub Actions pipeline (lint → format → typecheck → test → build).
- **Docker dev stack**: MongoDB 8 + Mailpit + the API with hot reload.

---

## Why a monorepo with pnpm workspaces?

The client and server share one thing that must never drift: the **API contract**.
If the server changes what `/api/health` returns and the client still expects the old
shape, nothing warns you in two separate repos — you find out at runtime.

In a workspace, both apps import the same types from `@skillder/shared`:

```ts
// packages/shared/src/index.ts
export interface ApiEnvelope<T> {
  success: boolean;
  data: T | null;
  message: string;
  error: ApiErrorShape | null;
}
```

Change the envelope and `tsc` breaks **both** apps until they agree again. The
compiler becomes the contract enforcer.

**Why pnpm specifically:** it stores every package once on disk and hard-links it into
projects (fast, small), and its workspace protocol (`"@skillder/shared": "workspace:*"`)
links local packages without publishing them anywhere.

### The "internal package" pattern

`@skillder/shared` has **no build step**. Its `package.json` points straight at source:

```json
"main": "./src/index.ts",
"types": "./src/index.ts"
```

Vite (client), tsx (server dev), and Vitest all compile TypeScript on the fly, so they
consume the raw `.ts` happily. The only place that can't is the server's _production_
build — plain `node` can't run `.ts`. That's why the server builds with **tsup**
(an esbuild wrapper) and lists the shared package in `noExternal`, which means
"compile this into my bundle instead of leaving it as an import":

```ts
// server/tsup.config.ts
noExternal: ['@skillder/shared'],
```

_Analogy:_ the shared package is a recipe card, not a pre-cooked meal. Everyone who
can cook (bundlers) reads the card directly; the production server gets the meal
cooked into its lunchbox at build time.

---

## The server, step by step

### 1. `config/env.ts` — validate the environment or refuse to start

The naive approach reads `process.env.PORT` wherever it's needed and discovers typos
at 2am. Here, **Zod** parses the entire environment once at boot:

```ts
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  MONGO_URI: z.string().min(1).default('mongodb://localhost:27017/skillder'),
  CLIENT_ORIGIN: z.url().default('http://localhost:5173'),
  LOG_LEVEL: z.enum([...]).default('info'),
});
```

`z.coerce.number()` matters because env vars are **always strings** — `"4000"`, not
`4000`. If validation fails the process prints what's wrong and exits. A server with
a broken config should die loudly at boot, not limp along and fail on the first request.

### 2. `config/logger.ts` — Pino, never console.log

`console.log` is synchronous (it can block the event loop under load) and produces
unstructured text. Pino emits JSON lines (`{"level":30,"msg":"MongoDB connected"}`)
that log aggregators can index. In development a `pino-pretty` transport makes them
human-readable; in production raw JSON goes to stdout.

### 3. `config/db.ts` — connect, and decide what failure means

Two different answers depending on environment:

- **Production:** Mongo unreachable at boot → throw → process dies → the orchestrator
  (compose/k8s) restarts it. Fail fast.
- **Development:** keep the API alive, log the error, retry every 5s in the background.
  The health endpoint honestly reports `"db": "disconnected"` meanwhile.

This is the difference between _liveness_ (the process runs) and _readiness_ (it can
do real work), collapsed into one endpoint for now.

### 4. `app.ts` — the middleware pipeline

`createApp()` builds the Express app **without** binding a port or connecting to
anything. That's deliberate: tests import the app and drive it in-memory with
supertest — no port collisions, no network, fast.

Order of middleware is the order of the request's journey:

```
helmet → cors → express.json → sanitizeInput → pino-http → routes → notFound → errorHandler
```

- **helmet** sets defensive HTTP headers (no sniffing, no framing, etc.).
- **cors** allows exactly one origin (`CLIENT_ORIGIN`) with credentials — a wildcard
  `*` with cookies is both insecure and rejected by browsers anyway.
- **`app.set('query parser', 'simple')`** — with the default "extended" parser,
  `?a[$gt]=x` in a URL becomes a nested object `{ a: { $gt: 'x' } }`. The simple
  parser keeps query values flat strings, closing that injection door entirely.

### 5. `middleware/sanitize.ts` — the express-mongo-sanitize story

The spec originally called for `express-mongo-sanitize`. It's abandoned and **crashes
on Express 5** because it assigns to `req.query`, which Express 5 turned into a
read-only getter. Instead of pinning an old Express, this project has a ~20-line
middleware that recursively strips `$`-prefixed and dotted keys from the body:

```ts
{ "email": { "$gt": "" } }   →   { "email": {} }
```

Why those keys? A Mongo query like `User.findOne({ email: req.body.email })` with the
payload above would match **every** user (`$gt: ""` is true for any string) — that's a
classic login bypass. Strings can't do this; only object keys can, so stripping
operator keys kills the attack. Zod validation (coming with the first real routes)
whitelists shapes on top of this — defense in depth.

### 6. `middleware/error.ts` — one exit door for failures

Every error, thrown anywhere, funnels into a single handler that emits the same
envelope as successes (`success: false`, `error: { code, details }`). Two rules:

- **Only `ApiError` instances speak to clients.** An unexpected `TypeError` becomes a
  generic 500 — its real message might leak internals (stack traces, query text).
- Express 5 recognises an error handler **by its 4-argument signature**, so the unused
  `_next` parameter must stay.

Express 5 bonus: async route handlers that reject are forwarded to this handler
automatically — no more `catch(next)` wrappers or `express-async-handler` (that
package exists purely to patch Express 4).

### 7. The graceful shutdown in `server.ts`

On SIGINT/SIGTERM: stop accepting connections, let in-flight requests finish,
disconnect Mongo, exit 0. A 10-second unref'd timer force-exits if something hangs.
Docker sends SIGTERM on `compose down` — without this, containers get SIGKILLed
after a timeout and in-flight requests are dropped mid-body.

---

## Data-flow walkthrough: what happens when the splash loads

1. Browser opens `http://localhost:5173`. Vite serves `index.html`, which loads
   `src/main.tsx` → mounts `<App/>` inside a `QueryClientProvider`.
2. `App` runs `useQuery({ queryKey: ['health'], queryFn: fetchHealth, refetchInterval: 5000 })`.
   TanStack Query owns the loading/error/success state — no `useEffect`, no manual
   `useState` juggling, automatic refetch every 5s.
3. `fetch('/api/health')` hits the **Vite dev proxy** (same origin, so no CORS in the
   browser), which forwards to `http://localhost:4000`.
4. Express runs the middleware pipeline; the health route asks Mongoose
   `connection.readyState === ConnectionStates.connected` and responds with the envelope.
5. The client narrows the envelope (`success && data !== null`), and the typed
   `HealthStatus` — the **same interface the server imported** — drives the chips.

---

## Commands run (in order)

```bash
curl -fsSL https://get.pnpm.io/install.sh | env PNPM_VERSION=10.15.0 sh -   # install pnpm
git init -b main                          # repo, main as default branch
pnpm install                              # install + link the workspace
pnpm lint && pnpm format                  # ESLint + Prettier gates
pnpm typecheck                            # tsc --noEmit in every package
pnpm test                                 # Vitest (3 passing)
pnpm build                                # tsup (server) + vite build (client)
pnpm --filter @skillder/server dev        # API on :4000
pnpm --filter @skillder/client dev        # splash on :5173
```

---

## Pitfalls hit or avoided (the war stories)

1. **macOS AirPlay owns port 5000.** The API originally used 5000 and `curl` kept
   returning an empty `403` — from **ControlCenter**, not our server. macOS's AirPlay
   Receiver listens on 5000 and, thanks to `SO_REUSEPORT`, Node even _appeared_ to bind
   successfully. `lsof -nP -iTCP:5000` exposed it. The API now defaults to **4000**.
2. **`express-mongo-sanitize` + Express 5 = crash** (see above). Replaced with our own
   middleware and the simple query parser.
3. **pnpm 10 blocks dependency install scripts** by default (supply-chain protection —
   a compromised package can't silently run code on `pnpm install`). esbuild needs its
   script to place its binary, so it's explicitly allow-listed in `pnpm-workspace.yaml`
   under `onlyBuiltDependencies`. When bcrypt arrives in the auth phase, it joins that list.
4. **Typed ESLint caught a real bug pattern on day one:** comparing Mongoose's
   `readyState` (an enum) with a bare `1`. Now it's `ConnectionStates.connected` —
   readable and safe if upstream ever renumbers.
5. **Docker bind mounts poison `node_modules`.** Mounting the repo into a Linux
   container while the host has macOS-compiled binaries breaks native deps. The compose
   file mounts the repo but overlays every `node_modules` with a **named volume**, so
   each OS keeps its own.
6. **Vite proxy instead of client-side CORS calls in dev:** the browser talks to one
   origin only, which also means the future refresh-token cookie behaves in dev exactly
   as it will behind Nginx in production.

---

## Interview-style questions

**Q1. Why does the API return the same JSON envelope for successes and failures?**
Clients can parse _every_ response the same way: check `success`, then read `data` or
`error`. No guessing whether a 404 body is HTML, plain text, or a different shape per
route. It also makes the TypeScript contract (`ApiEnvelope<T>`) possible.

**Q2. Why validate `process.env` with Zod instead of reading variables directly?**
Env vars are untyped strings supplied by the machine, so they're user input from the
program's point of view. Validating once at boot converts them into a typed, trusted
object and turns misconfiguration into an immediate, loud failure instead of a subtle
runtime bug. `z.coerce` handles the string→number conversion explicitly.

**Q3. How does your NoSQL-injection protection work without express-mongo-sanitize?**
Three layers: (1) Express's _simple_ query parser keeps query strings flat, so no
nested operator objects can arrive via URL; (2) a middleware strips `$`-prefixed and
dotted keys from JSON bodies recursively; (3) every route will validate inputs with
Zod schemas that whitelist expected fields. An attacker's `{"password": {"$ne": ""}}`
dies at layer 2, and anything exotic dies at layer 3.

**Q4. Why can tests hit the API without starting a server or a database?**
`createApp()` is a pure factory — it wires middleware and routes but never calls
`listen()` or `mongoose.connect()`. Supertest drives the app object directly in
memory. The health test even asserts `db: "disconnected"`, proving the endpoint
degrades honestly.

**Q5. What does `tsup` do that `tsc` doesn't, and why does the server need it?**
`tsc` type-checks and transpiles file-by-file but doesn't bundle; it would leave
`import '@skillder/shared'` pointing at raw `.ts` inside `node_modules`, which plain
Node can't execute. tsup (esbuild) bundles the workspace package into `dist/server.js`.
Type _checking_ still happens separately via `tsc --noEmit` — each tool does the one
thing it's good at.
