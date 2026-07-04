# File map

Every file in the repo, what it does, and why it exists. Updated whenever files are
added or moved. (`design-prototype/` is the untouched static design reference — not
part of the app.)

## Root

| File                                   | What / why                                                                                                                                                                               |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `package.json`                         | Workspace root: shared dev tooling (ESLint, Prettier, Husky, TypeScript) and the scripts you actually run (`pnpm dev`, `lint`, `test`, …). `packageManager` pins pnpm for corepack + CI. |
| `pnpm-workspace.yaml`                  | Declares which folders are workspace packages; allow-lists which deps may run install scripts (pnpm 10 blocks them by default).                                                          |
| `pnpm-lock.yaml`                       | Exact resolved version of every dependency — committed so installs are reproducible everywhere.                                                                                          |
| `tsconfig.base.json`                   | Strict-mode compiler flags every package extends, so "how strict is TypeScript" is decided exactly once.                                                                                 |
| `eslint.config.js`                     | Flat ESLint config for the whole repo: typed rules via `projectService`, React hooks rules scoped to `client/`, Prettier conflicts disabled.                                             |
| `.prettierrc.json` / `.prettierignore` | Code formatting rules; generated/vendor files excluded.                                                                                                                                  |
| `.editorconfig`                        | Editor-level defaults (2-space indent, LF, final newline) for people not using Prettier plugins.                                                                                         |
| `.gitignore`                           | Keeps `node_modules`, builds, real `.env` files, uploads, and OS noise out of git.                                                                                                       |
| `.husky/pre-commit`                    | Runs `lint-staged` before every commit — unformatted or lint-failing code can't be committed.                                                                                            |
| `README.md`                            | Project intro, stack, quick start, repo layout.                                                                                                                                          |

## packages/shared — `@skillder/shared`

| File            | What / why                                                                                                                                     |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `package.json`  | Internal package manifest: `main`/`types` point at raw TS source (no build step — consumers compile it).                                       |
| `tsconfig.json` | Typecheck config for the package on its own.                                                                                                   |
| `src/index.ts`  | The API contract: `ApiEnvelope<T>`, `ApiErrorShape`, `USER_ROLES`/`UserRole`, `HealthStatus`. Imported by both apps so they can't drift apart. |

## server — `@skillder/server`

| File                          | What / why                                                                                                                                              |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `package.json`                | Server deps + scripts (`dev` = tsx watch, `build` = tsup bundle, `test` = vitest).                                                                      |
| `tsconfig.json`               | NodeNext ESM config — matches how Node 22 actually resolves modules (hence `.js` extensions in imports).                                                |
| `tsup.config.ts`              | Production bundler config; compiles `@skillder/shared` into the bundle (`noExternal`).                                                                  |
| `vitest.config.ts`            | Test runner config; forces `NODE_ENV=test` so the app skips request logging.                                                                            |
| `.env.example`                | Documented template for every env var the server reads. Copy to `.env`.                                                                                 |
| `src/config/env.ts`           | Zod-validates `process.env` at boot; exports typed `env` + `isDev/isTest/isProd`. Server refuses to start if invalid.                                   |
| `src/config/logger.ts`        | Pino logger — JSON lines in production, pretty-printed in dev. The only sanctioned way to log.                                                          |
| `src/config/db.ts`            | Mongoose connection: fail-fast in production, background retry in dev so the health endpoint can report honestly.                                       |
| `src/app.ts`                  | `createApp()` — builds the Express app (helmet, cors, json, sanitize, pino-http, routes, 404, error handler) without binding a port; tests import this. |
| `src/server.ts`               | Entry point: connect DB → listen → graceful shutdown on SIGINT/SIGTERM.                                                                                 |
| `src/routes/health.routes.ts` | `GET /api/health` — process status + DB readiness in the standard envelope.                                                                             |
| `src/middleware/error.ts`     | `notFoundHandler` (unknown route → 404 ApiError) and `errorHandler` (every error → envelope; non-ApiError becomes an opaque 500).                       |
| `src/middleware/sanitize.ts`  | NoSQL-injection guard: strips `$`/dotted keys from request bodies. Replaces abandoned `express-mongo-sanitize` (breaks on Express 5).                   |
| `src/utils/api-error.ts`      | `ApiError` class + static helpers (`badRequest`, `unauthorized`, …) — the only error type translated into HTTP responses.                               |
| `src/utils/respond.ts`        | `sendOk()` — the single place success envelopes are built.                                                                                              |
| `tests/health.test.ts`        | Supertest suite: health envelope, 404 envelope, hostile-body smoke test. Runs with no server and no DB.                                                 |

## client — `@skillder/client`

| File                 | What / why                                                                                                                          |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `package.json`       | Client deps (React 19, TanStack Query) + scripts.                                                                                   |
| `tsconfig.json`      | Solution-style config that just references the two below (matches the official Vite template; makes typed ESLint work).             |
| `tsconfig.app.json`  | Browser code config (`src/`): DOM libs, react-jsx.                                                                                  |
| `tsconfig.node.json` | Node-side config for `vite.config.ts` only.                                                                                         |
| `vite.config.ts`     | Vite + React plugin; proxies `/api` → `:4000` so dev is same-origin (no CORS, cookies behave like production).                      |
| `.env.example`       | Client env template (`VITE_PROXY_TARGET`).                                                                                          |
| `index.html`         | HTML shell: fonts (Plus Jakarta Sans + Inter, same as the design prototype), favicon, root div.                                     |
| `public/favicon.svg` | Skillder mark — gradient rounded square + lightning bolt, drawn from the prototype's gradient tokens.                               |
| `src/main.tsx`       | Entry: React root + `QueryClientProvider`.                                                                                          |
| `src/App.tsx`        | Phase-0 status splash: queries `/api/health` (typed by `@skillder/shared`), renders API/DB chips with loading/error/success states. |
| `src/index.css`      | Minimal subset of the design tokens (full Tailwind v4 port is Phase 1).                                                             |

## docker

| File                    | What / why                                                                                                                                                  |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `docker-compose.yml`    | Dev stack: MongoDB 8 (healthchecked), Mailpit (SMTP catcher, UI on :8025), API with hot reload. Named volumes isolate Linux `node_modules` from the host's. |
| `server.dev.Dockerfile` | Dev-only image: Node 22 alpine + pnpm; installs deps on boot and runs tsx watch against the bind-mounted source.                                            |

## .github

| File               | What / why                                                                                    |
| ------------------ | --------------------------------------------------------------------------------------------- |
| `workflows/ci.yml` | On every push/PR: install (frozen lockfile) → lint → format check → typecheck → test → build. |

## docs

| File                        | What / why                                                                                     |
| --------------------------- | ---------------------------------------------------------------------------------------------- |
| `journal/01-scaffolding.md` | Phase 0 journal: monorepo choice, server spine, pitfalls (AirPlay port 5000!), interview Q&As. |
| `journal/FILE_MAP.md`       | This file.                                                                                     |
