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

| File                 | What / why                                                                                                                                                                                                                |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `package.json`       | Client deps (React 19, TanStack Query) + scripts.                                                                                                                                                                         |
| `tsconfig.json`      | Solution-style config that just references the two below (matches the official Vite template; makes typed ESLint work).                                                                                                   |
| `tsconfig.app.json`  | Browser code config (`src/`): DOM libs, react-jsx.                                                                                                                                                                        |
| `tsconfig.node.json` | Node-side config for `vite.config.ts` only.                                                                                                                                                                               |
| `vite.config.ts`     | Vite + React plugin; proxies `/api` → `:4000` so dev is same-origin (no CORS, cookies behave like production).                                                                                                            |
| `.env.example`       | Client env template (`VITE_PROXY_TARGET`).                                                                                                                                                                                |
| `index.html`         | HTML shell: fonts (Plus Jakarta Sans + Inter), favicon, root div, and the pre-paint theme script that prevents dark-mode FOUC.                                                                                            |
| `public/favicon.svg` | Skillder mark — gradient rounded square + lightning bolt, drawn from the prototype's gradient tokens.                                                                                                                     |
| `components.json`    | shadcn/ui CLI config (aliases, css entry) so `pnpm dlx shadcn add <component>` drops Radix parts into `components/ui/`.                                                                                                   |
| `src/main.tsx`       | Entry: React root → Providers → RouterProvider.                                                                                                                                                                           |
| `src/index.css`      | **The design system.** Raw theme variables (light+dark, ported 1:1 from the prototype), Tailwind v4 `@theme` token mapping, base styles, signature utilities (gradients, float, skel, reveal), keyframes, reduced-motion. |

### client / src/app

| File            | What / why                                                                           |
| --------------- | ------------------------------------------------------------------------------------ |
| `providers.tsx` | All context providers in one place (TanStack Query for now; auth/socket join later). |
| `router.tsx`    | React Router v7 route table: `/` (status splash), `/design` (reference page).        |

### client / src/components/ui — primitives

| File              | What / why                                                                                                                                                              |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `button.tsx`      | CVA-variant Button (primary gradient w/ shine sweep, solid, secondary, ghost × 5 sizes) with `asChild` via Radix Slot.                                                  |
| `card.tsx`        | Surface card; `hover` prop adds the lift + violet border effect.                                                                                                        |
| `badge.tsx`       | Base Badge + CategoryBadge (8 tones), StatusBadge (exchange lifecycle), FormatBadge (Online/In-Person/Both), WantBadge. Exports `ExchangeStatus`/`SessionFormat` types. |
| `avatar.tsx`      | Initials-on-gradient avatar with optional double ring; photos replace it in the profile phase.                                                                          |
| `star-rating.tsx` | 1–5 stars, read-only or interactive (`onChange`), optional numeric value.                                                                                               |
| `input.tsx`       | 44px text field with theme-aware violet focus ring.                                                                                                                     |
| `skeleton.tsx`    | Shimmer placeholder built on the `.skel` utility.                                                                                                                       |

### client / src/components — composites

| File                     | What / why                                                                           |
| ------------------------ | ------------------------------------------------------------------------------------ |
| `logo.tsx`               | Skillder mark: gradient zap tile + wordmark (sizes, white-on-dark option).           |
| `theme-toggle.tsx`       | Sliding sun/moon switch bound to the Zustand theme store ('app' and 'pub' variants). |
| `search-bar.tsx`         | Icon + borderless input + clear + gradient submit (md/lg).                           |
| `stats-card.tsx`         | KPI card (icon tile, value, label, trend badge) in 5 tones — dashboard + admin.      |
| `empty-state.tsx`        | Dashed-border empty state with gradient icon tile and optional action.               |
| `user-profile-mini.tsx`  | Avatar + name + rating + city inline block; exports the `MiniUser` type.             |
| `reveal.tsx`             | Reveal-on-scroll wrapper (single or staggered children) over `useReveal`.            |
| `skill-listing-card.tsx` | The signature browse-grid listing card (badges, owner, "looking for", request CTA).  |

### client / src/features

| File                                   | What / why                                                                                              |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `home/home-page.tsx`                   | Status splash (API/DB health chips) restyled with the token system.                                     |
| `design-system/design-system-page.tsx` | `/design` — living reference: swatches, gradients, type scale, geometry, all components in both themes. |
| `design-system/demo-data.ts`           | Sample users/listing for the reference page only (mirrors prototype mock data).                         |

### client / src/lib · hooks · stores

| File                    | What / why                                                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `lib/utils.ts`          | `cn()` — clsx + tailwind-merge, the class-combining helper every component uses.                                                      |
| `lib/categories.ts`     | The 8-category taxonomy (ids, names, icons, literal tone classes — Tailwind can't see dynamic class names) + avatar gradient palette. |
| `hooks/use-reveal.ts`   | IntersectionObserver hook that adds `.in-view` once; respects reduced motion.                                                         |
| `stores/theme-store.ts` | Persisted Zustand store owning light/dark; applies `data-theme` to `<html>`; contract shared with the index.html pre-paint script.    |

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

| File                          | What / why                                                                                                                 |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `journal/01-scaffolding.md`   | Phase 0 journal: monorepo choice, server spine, pitfalls (AirPlay port 5000!), interview Q&As.                             |
| `journal/02-design-system.md` | Phase 1 journal: Tailwind v4 token architecture (`@theme inline`), theming layers, CVA patterns, FOUC fix, interview Q&As. |
| `journal/FILE_MAP.md`         | This file.                                                                                                                 |
