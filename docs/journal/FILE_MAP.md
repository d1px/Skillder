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
| `README.md`                            | Project intro, stack, quick start, repo layout, deployment pointer.                                                                                                                      |
| `Dockerfile`                           | Production multi-stage image: builds the monorepo, then serves API + realtime + the built SPA from one non-root container (`CLIENT_DIST`).                                               |
| `.dockerignore`                        | Keeps the image build context small and reproducible (no host `node_modules`, `dist`, `.env`, docs).                                                                                     |
| `render.yaml`                          | Render Blueprint: one Docker web service, `MONGO_URI` from Atlas, generated `JWT_ACCESS_SECRET`, health check on `/api/health`.                                                          |

## packages/shared — `@skillder/shared`

| File             | What / why                                                                                                                                                                        |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `package.json`   | Internal package manifest: `main`/`types` point at raw TS source (no build step — consumers compile it).                                                                          |
| `tsconfig.json`  | Typecheck config for the package on its own.                                                                                                                                      |
| `src/index.ts`   | The API contract: `ApiEnvelope<T>`, `ApiErrorShape`, `USER_ROLES`/`UserRole`, `HealthStatus`. Imported by both apps so they can't drift apart.                                    |
| `src/auth.ts`    | Auth contract: `registerSchema`/`loginSchema` (Zod — validated by the server AND wired into client forms), `AuthUser` (incl. `onboardingCompleted`, `avatarUrl`), `AuthResponse`. |
| `src/profile.ts` | Canonical taxonomy (categories, proficiency, formats, availability) + skill/preferences schemas, `updateProfileSchema` (partial PATCH), `UserProfile` DTO.                        |
| `src/listing.ts` | Listing contract: create/update schemas, browse query schema (CSV categories, coercions), `Listing`/`ListingDetail`/`Paginated<T>` DTOs.                                          |
| `src/swipe.ts`   | Swipe/match contract: `swipeSchema`, `SWIPE_DAILY_LIMIT`, `DiscoverProfile`/`DiscoverResponse`/`MatchDto`/`SwipeResult` DTOs.                                                     |
| `src/chat.ts`    | Chat contract: `sendMessageSchema`, `MessageDto`/`ConversationDto`, and the typed Socket.io `ServerToClientEvents`/`ClientToServerEvents` + `SocketAuth`.                         |
| `src/session.ts` | Session/review/endorsement contract: schemas, `SESSION_TRANSITIONS` state table, `SessionDto`/`ReviewDto`/`ReputationDto`/`EndorsementSummary`.                                   |
| `src/billing.ts` | Premium contract (provider-agnostic so Stripe drops in): `PREMIUM_MONTHLY_PRICE`, `PREMIUM_FEATURES`, `SUBSCRIPTION_STATUSES`, `SubscriptionDto`, `LikesResponse`.                |
| `src/admin.ts`   | Admin/moderation contract: `AdminStats`, `AdminUserRow`/`AdminListingRow` (+ paginated), the users/listings query schemas and `suspendUserSchema`.                                |

## server — `@skillder/server`

| File                                                                     | What / why                                                                                                                                                                                                                     |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `package.json`                                                           | Server deps + scripts (`dev` = tsx watch, `build` = tsup bundle, `test` = vitest).                                                                                                                                             |
| `tsconfig.json`                                                          | NodeNext ESM config — matches how Node 22 actually resolves modules (hence `.js` extensions in imports).                                                                                                                       |
| `tsup.config.ts`                                                         | Production bundler config; compiles `@skillder/shared` into the bundle (`noExternal`).                                                                                                                                         |
| `vitest.config.ts`                                                       | Test runner config; forces `NODE_ENV=test` so the app skips request logging.                                                                                                                                                   |
| `.env.example`                                                           | Documented template for every env var the server reads. Copy to `.env`.                                                                                                                                                        |
| `src/config/env.ts`                                                      | Zod-validates `process.env` at boot; exports typed `env` + `isDev/isTest/isProd`. Server refuses to start if invalid. Includes `CLIENT_DIST` (prod SPA path) and `STRIPE_SECRET_KEY`.                                          |
| `src/config/logger.ts`                                                   | Pino logger — JSON lines in production, pretty-printed in dev. The only sanctioned way to log.                                                                                                                                 |
| `src/config/db.ts`                                                       | Mongoose connection: fail-fast in production, background retry in dev so the health endpoint can report honestly.                                                                                                              |
| `src/app.ts`                                                             | `createApp()` — builds the Express app (helmet, cors, json, sanitize, pino-http, routes, 404, error handler) without binding a port; tests import this. In prod: `trust proxy` + serves the SPA when `CLIENT_DIST` is set.     |
| `src/server.ts`                                                          | Entry point: connect DB → listen → graceful shutdown on SIGINT/SIGTERM.                                                                                                                                                        |
| `src/routes/health.routes.ts`                                            | `GET /api/health` — process status + DB readiness in the standard envelope.                                                                                                                                                    |
| `src/routes/auth.routes.ts`                                              | `/api/auth` router: register/login (validated + strictly rate-limited), refresh/logout (looser limiter), me (guarded).                                                                                                         |
| `src/controllers/auth.controller.ts`                                     | Thin HTTP layer: validated body → service → cookie + envelope. No business logic.                                                                                                                                              |
| `src/services/auth.service.ts`                                           | The auth business logic: register (409 on dup, bcrypt 12), login (uniform 401), refresh **rotation with family reuse detection**, logout, me. Login and refresh both reject **suspended** accounts.                            |
| `src/services/token.service.ts`                                          | Access JWT sign/verify, opaque refresh token generation + sha256 hashing, cookie options (`httpOnly`, `SameSite=Strict`, `Path=/api/auth`).                                                                                    |
| `src/models/user.model.ts`                                               | User schema: identity (unique email, hidden `passwordHash`, role, `isPremium` + `subscription` subdoc, `suspended` moderation flag) + profile (bio, city, avatar, skills subdocs, preferences, `onboardingCompleted`).         |
| `src/services/user.service.ts`                                           | Profile logic: DTO mappers (`toAuthUser`/`toUserProfile`), partial updates, server-side onboarding completeness check, avatar replace-then-cleanup.                                                                            |
| `src/services/upload.service.ts`                                         | Env-gated storage: Cloudinary (512² face crop) when configured, disk + `/uploads` otherwise. Server-generated filenames only.                                                                                                  |
| `src/controllers/user.controller.ts`                                     | Thin HTTP layer for `/api/users/me` (get/patch/avatar/onboarding).                                                                                                                                                             |
| `src/routes/user.routes.ts`                                              | `/api/users` router — all routes behind `requireAuth`; avatar via Multer.                                                                                                                                                      |
| `src/middleware/upload.ts`                                               | Multer 2 memory storage: 5MB cap, JPEG/PNG/WebP allow-list.                                                                                                                                                                    |
| `tests/users.test.ts`                                                    | Profile API suite: defaults, partial updates, validation limits, privilege-escalation stripping, completeness rules, upload accept/reject/serve.                                                                               |
| `src/models/listing.model.ts`                                            | Listing schema: owner ref, category/format enums, `isActive`, weighted text index + category/createdAt compound index.                                                                                                         |
| `src/services/listing.service.ts`                                        | Browse aggregation ($lookup owner → filter → sort → $facet pagination), escaped-regex search, detail with owner profile, owner-or-admin CRUD.                                                                                  |
| `src/controllers/listing.controller.ts`                                  | Thin HTTP layer for `/api/listings`.                                                                                                                                                                                           |
| `src/routes/listing.routes.ts`                                           | Public browse/detail; auth-guarded create/update/delete; ObjectId param validation.                                                                                                                                            |
| `src/utils/params.ts`                                                    | `objectIdParams` — malformed ids become 400s, not CastError 500s.                                                                                                                                                              |
| `src/seed/seed-data.ts`                                                  | Seed data: prototype cast + 3 demo accounts + 18-strong volume cast (33 users), 12 listings, and the email-keyed relationship graph (`SEED_MATCHES`/`SEED_LIKES`/`SEED_CONVERSATIONS`/`SEED_SESSIONS`/`SEED_ENDORSEMENTS`).    |
| `src/seed/run-seed.ts`                                                   | `runSeed()` — refuses production, wipes collections, inserts users/listings, then resolves the graph into swipes/matches/messages/sessions/reviews/endorsements (recomputing reviewed ratings). Reports per-collection counts. |
| `src/seed/index.ts`                                                      | CLI entry for `pnpm seed`: connect → runSeed → disconnect.                                                                                                                                                                     |
| `tests/listings.test.ts`                                                 | Browse filters (search/category/format/city/rating/sort/pagination), paused hiding, detail, id validation, ownership matrix.                                                                                                   |
| `tests/seed.test.ts`                                                     | Seed integrity: counts, demo logins, admin role, idempotence, the relationship-graph counts, and that seeded matches/who-liked-you/reputation actually serve through the API.                                                  |
| `src/models/swipe.model.ts`                                              | One doc per swipe decision; unique `{swiper,target}` index (one decision ever) + daily-count and reciprocal-lookup indexes.                                                                                                    |
| `src/models/match.model.ts`                                              | Mutual like stored as a canonical pair (smaller id = userA) with a unique index; `canonicalPair()` helper.                                                                                                                     |
| `src/services/compatibility.service.ts`                                  | Pure `compatibilityScore(a,b)` 0–100 (skills 60 / format 15 / location 15 / availability 10), symmetric; exported `WEIGHTS`.                                                                                                   |
| `src/services/discover.service.ts`                                       | The deck: onboarded strangers I haven't swiped, scored + ranked with a premium boost; `swipesRemaining()` (UTC-day count); `likesReceived()` (premium sees faces, free sees count).                                            |
| `src/services/swipe.service.ts`                                          | `createSwipe` (limit → record → reciprocal → canonical-pair match upsert) and `listMatches`.                                                                                                                                   |
| `src/controllers/discover.controller.ts` / `swipe.controller.ts`         | Thin HTTP layer for the deck, swipes and matches.                                                                                                                                                                              |
| `src/routes/discover.routes.ts`                                          | `/api/discover`, `/api/swipes`, `/api/matches` — all auth-guarded, validated.                                                                                                                                                  |
| `tests/compatibility.test.ts`                                            | 8 unit tests: empty, perfect trade, symmetry, partial/category credit, location+availability, format rules, bounds.                                                                                                            |
| `tests/swipes.test.ts`                                                   | Discover (auth, onboarding gate, exclusions, counter) + swipes (record, self/unknown reject, dup 409, mutual match both-sided, pass ≠ match, daily limit vs premium).                                                          |
| `src/models/message.model.ts`                                            | One chat message per doc (match room, sender, body, `readAt`); history + unread indexes.                                                                                                                                       |
| `src/services/message.service.ts`                                        | Chat logic: match-membership authz, send (+emit to both), history pagination, mark-read (+emit), conversations list with unread/presence.                                                                                      |
| `src/controllers/message.controller.ts` / `src/routes/message.routes.ts` | REST for `/api/conversations` and `/api/matches/:id/{messages,read}`.                                                                                                                                                          |
| `src/socket/io.ts`                                                       | JWT-authenticated Socket.io server: handshake auth, presence broadcast, conversation rooms, typing relay, disconnect handling.                                                                                                 |
| `src/socket/registry.ts`                                                 | Decouples services from socket.io: holds the io ref + presence counts; `emitToUser`, `isOnline`, connection transitions.                                                                                                       |
| `src/socket/types.ts`                                                    | Typed `IoServer`/`AppSocket` + room-name helpers.                                                                                                                                                                              |
| `tests/messages.test.ts`                                                 | REST chat: send/authz/validation, history pagination, conversations (last message + unread), mark-read.                                                                                                                        |
| `tests/socket.test.ts`                                                   | Real socket↔client: handshake auth (reject/accept), live `message:new` delivery, live `match:new` notification.                                                                                                                |
| `src/models/session.model.ts`                                            | Skill-exchange session between a match's two users: skills, time, format, status.                                                                                                                                              |
| `src/models/review.model.ts`                                             | Post-session review; unique `(session, reviewer)` index = one review per person per session.                                                                                                                                   |
| `src/models/endorsement.model.ts`                                        | Peer skill endorsement; unique `(endorser, subject, skill)` index; skill lowercased.                                                                                                                                           |
| `src/services/session.service.ts`                                        | Session state machine: propose, respond (transition + role rules), list; emits `session:update`.                                                                                                                               |
| `src/services/review.service.ts`                                         | Review authz (completed + member + once), `recomputeRating` (aggregate → cached field), `getReputation` (reviews + endorsements + sessions).                                                                                   |
| `src/services/endorsement.service.ts`                                    | Idempotent endorse: requires a match, never self, upsert on the unique index.                                                                                                                                                  |
| `src/controllers/session.controller.ts` / `reputation.controller.ts`     | Thin HTTP for sessions/reviews and reputation/endorse.                                                                                                                                                                         |
| `src/routes/session.routes.ts` / `reputation.routes.ts`                  | `/api/matches/:id/sessions`, `/api/sessions/:id/{respond,review}`, `/api/users/:id/{reputation,endorse}`.                                                                                                                      |
| `tests/sessions.test.ts`                                                 | Lifecycle state machine + role rules, review authz/once/rating-recompute/averaging, endorsement uniqueness.                                                                                                                    |
| `src/services/payment/provider.ts`                                       | `PaymentProvider` interface + `MockPaymentProvider` (instant activation) behind an env-gated factory — the Stripe seam, mirroring the upload service's Cloudinary/disk split.                                                  |
| `src/services/billing.service.ts`                                        | The one place `isPremium` flips: `subscribe` (idempotent), `cancel` (400 if free), `getSubscription`; keeps the `subscription` subdoc in lockstep via the provider.                                                            |
| `src/controllers/billing.controller.ts` / `src/routes/billing.routes.ts` | Thin HTTP for `/api/billing/{status,subscribe,cancel}` — all behind `requireAuth`.                                                                                                                                             |
| `src/services/admin.service.ts`                                          | Moderation logic: platform stats (parallel counts), paginated/searchable user list, suspend/reactivate (never self or another admin; suspending revokes refresh tokens), listing list (incl. paused) + removal.                |
| `src/controllers/admin.controller.ts` / `src/routes/admin.routes.ts`     | Thin HTTP for `/api/admin/{stats,users,users/:id/suspend,listings,listings/:id}` — the router applies `requireAuth` + `requireRole('admin')` once, up front.                                                                   |
| `tests/admin.test.ts`                                                    | Admin authz (401/403/200), stats counts, user search/pagination, suspend→login-blocked→reactivate, self/admin-suspend guards, listing removal.                                                                                 |
| `tests/billing.test.ts`                                                  | Subscribe → premium/unlimited swipes, cancel → free, idempotency + cancel-when-free 400, and likes gating (free count-only vs premium full list, pending-like disappears on match).                                            |
| `src/models/refresh-token.model.ts`                                      | One doc per issued refresh token: hash (never raw), `familyId` for reuse detection, TTL index self-cleans expired docs.                                                                                                        |
| `src/middleware/auth.ts`                                                 | `requireAuth` (Bearer verify → `req.user`; expired vs invalid distinguished), `optionalAuth` (attach user if present, never reject), `requireRole` (403 gate).                                                                 |
| `src/middleware/validate.ts`                                             | Zod validation middleware — every route's inputs parse through a schema or 400 with per-field details.                                                                                                                         |
| `src/middleware/error.ts`                                                | `notFoundHandler` (unknown route → 404 ApiError) and `errorHandler` (every error → envelope; non-ApiError becomes an opaque 500).                                                                                              |
| `src/middleware/sanitize.ts`                                             | NoSQL-injection guard: strips `$`/dotted keys from request bodies. Replaces abandoned `express-mongo-sanitize` (breaks on Express 5).                                                                                          |
| `src/types/express.d.ts`                                                 | Type augmentation: `req.user` set by requireAuth.                                                                                                                                                                              |
| `src/utils/api-error.ts`                                                 | `ApiError` class + static helpers (`badRequest`, `unauthorized`, …) — the only error type translated into HTTP responses.                                                                                                      |
| `src/utils/respond.ts`                                                   | `sendOk()` — the single place success envelopes are built.                                                                                                                                                                     |
| `scripts/dev-db.ts`                                                      | Ephemeral real mongod on :27017 via mongodb-memory-server — local dev without Docker (`pnpm dev:db`).                                                                                                                          |
| `tests/setup.ts`                                                         | Per-file in-memory MongoDB + collection cleanup between tests.                                                                                                                                                                 |
| `tests/health.test.ts`                                                   | Supertest suite: health envelope (db connected under test setup), 404 envelope, hostile-body smoke test.                                                                                                                       |
| `tests/deployment.test.ts`                                               | Production SPA serving: `CLIENT_DIST` serves index.html at `/` and on deep client routes, hashed assets directly, while unknown `/api/*` stays a JSON 404.                                                                     |
| `tests/auth.test.ts`                                                     | The auth lifecycle: register (cookie flags, no hash leak), duplicate 409, validation 400, login 401 uniformity, /me, **rotation + reuse detection + family revocation**, logout.                                               |
| `tests/rbac.test.ts`                                                     | `requireAuth` + `requireRole` on a minimal app: 401 anonymous, 403 user, 200 admin.                                                                                                                                            |
| `tests/token.service.test.ts`                                            | Unit: JWT roundtrip/forgery/tampering, refresh token entropy + hashing, expiry window.                                                                                                                                         |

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
| `textarea.tsx`    | Multiline sibling of Input — same border/focus treatment.                                                                                                               |
| `select.tsx`      | Styled native select with chevron (accessible for free).                                                                                                                |
| `segmented.tsx`   | Pill-track radio group (session format picker, browse filters later).                                                                                                   |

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

| File                                        | What / why                                                                                                                                       |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `home/home-page.tsx`                        | Status splash (API/DB health chips) + auth-aware CTA.                                                                                            |
| `design-system/design-system-page.tsx`      | `/design` — living reference: swatches, gradients, type scale, geometry, all components in both themes.                                          |
| `design-system/demo-data.ts`                | Sample users/listing for the reference page only (mirrors prototype mock data).                                                                  |
| `auth/api.ts`                               | login/register/logout requests; logout clears the store even if the network call fails.                                                          |
| `auth/login-form.tsx` / `register-form.tsx` | react-hook-form + the SHARED Zod schemas (register extends with confirm/terms client-side); server errors in a banner.                           |
| `auth/auth-page.tsx`                        | Split-screen /auth: showcase left, form card right, login/signup toggle (prototype port).                                                        |
| `auth/auth-showcase.tsx`                    | Decorative mesh panel: floating skill chips, teach/learn glass cards, copy per mode.                                                             |
| `auth/require-auth.tsx`                     | Route guard: guests → /auth with return-to state. Session already settled by the root loader.                                                    |
| `auth/require-onboarded.tsx`                | Second gate: authenticated but un-onboarded users → /onboarding (flag rides on AuthUser — zero extra requests).                                  |
| `auth/require-admin.tsx`                    | Role gate for `/admin`: non-admins bounce to /app (the server re-checks the role on every /api/admin call regardless).                           |
| `admin/api.ts`                              | Admin queries/mutations: stats, paginated users/listings, suspend/reactivate, remove listing (all invalidate the `['admin']` cache).             |
| `admin/admin-page.tsx`                      | `/admin`: the moderation console — stats grid, searchable user table (suspend/reactivate), listing table (remove).                               |
| `auth/login-form.test.tsx`                  | RTL: validation messages, successful submit → store + onSuccess, 401 banner.                                                                     |
| `profile/api.ts`                            | `/users/me` requests + `useMe()` query; every profile response also syncs the auth store.                                                        |
| `onboarding/onboarding-page.tsx`            | 5-step wizard shell: progress bar, back button, step routing, completed-user bounce.                                                             |
| `onboarding/steps/*`                        | basics (city/bio), photo (upload preview or skip), skills ×2 (chips; offered collects proficiency), preferences (format + availability, finish). |
| `dashboard/dashboard-page.tsx`              | Guarded /app: the onboarded profile (avatar, bio, skills, preferences) with loading/error states. Discovery replaces it later.                   |
| `listings/api.ts`                           | Browse/detail queries (`keepPreviousData` pagination), URL-string params, DTO→card adapter.                                                      |
| `listings/browse-page.tsx`                  | `/browse`: URL-as-filter-state, debounced search, chips, sort, grid/list toggle, mobile filter sheet, pagination.                                |
| `listings/filter-sidebar.tsx`               | Category checkboxes, format segmented, city input, min-rating buttons (prototype refine panel).                                                  |
| `listings/listing-row.tsx`                  | Horizontal card for the browse list view.                                                                                                        |
| `listings/listing-detail-page.tsx`          | `/listings/:id`: breadcrumb, blurb, wants, availability, real reputation section, owner sidebar + safety card.                                   |
| `sessions/api.ts`                           | Sessions + reputation queries/mutations (propose, respond, review, reputation, endorse).                                                         |
| `sessions/session-panel.tsx`                | The sessions strip inside a conversation: propose button, session cards with contextual actions, review trigger.                                 |
| `sessions/propose-session-modal.tsx`        | Schedule modal (skills from the user's profile, datetime-local, format, note) — form schema converts to ISO.                                     |
| `sessions/review-modal.tsx`                 | Star-rating + text review dialog; updates the partner's reputation on submit.                                                                    |
| `sessions/session-status-badge.tsx`         | Status pill for the five session states.                                                                                                         |
| `sessions/reputation-section.tsx`           | Listing-detail reputation: rating summary, endorsable skill chips (viewer-aware), review list.                                                   |
| `components/ui/modal.tsx`                   | Reusable centered dialog (backdrop, close, Escape) used by the session/review modals.                                                            |
| `discover/api.ts`                           | Discover/swipe/matches queries + mutations for the matching loop.                                                                                |
| `discover/discover-page.tsx`                | `/app`: the deck host — swipe counter, "who liked you" banner, swipe mutation, out-of-swipes/empty states, match modal wiring.                   |
| `discover/swipe-deck.tsx`                   | The Motion deck: drag physics (tilt, LIKE/NOPE/SUPER stamps, velocity throw), 2-card depth stack, round pass/super/like buttons.                 |
| `discover/swipe-card.tsx`                   | Presentational profile card (gradient banner, avatar, compatibility badge, teach/want skills).                                                   |
| `discover/match-modal.tsx`                  | Full-screen animated "It's a Match!" celebration (Motion + AnimatePresence).                                                                     |
| `discover/matches-page.tsx`                 | `/matches`: grid of mutual matches, each with the other person + a live "Message" link.                                                          |
| `billing/api.ts`                            | Subscription status query + subscribe/cancel mutations; syncs the auth `isPremium` flag and invalidates me/likes/discover on plan change.        |
| `billing/premium-page.tsx`                  | `/app/premium`: the upgrade screen — price, features, subscribe/cancel, live status + renewal date, canceled-state note.                         |
| `likes/api.ts`                              | `/discover/likes` query (`useLikes`) powering the "who liked you" screen and the discover banner.                                                |
| `likes/likes-page.tsx`                      | `/app/likes`: premium grid with like-back (→ match modal) and pass; free plan gets the locked teaser with the real count + upgrade CTA.          |
| `chat/api.ts`                               | Conversations + messages queries, send + mark-read requests.                                                                                     |
| `chat/use-realtime.ts`                      | Socket lifecycle hook: connects when authed, routes every server event into the query cache/socket store, disconnects on logout.                 |
| `chat/chat-page.tsx`                        | `/messages` + `/messages/:matchId`: responsive two-pane messenger (list + thread).                                                               |
| `chat/conversation-list.tsx`                | Inbox rows: avatar + presence dot, last message, timestamp, unread badge.                                                                        |
| `chat/message-thread.tsx`                   | The thread: day-grouped bubbles, read receipts (✓/✓✓), typing indicator, presence, composer with typing emit.                                    |
| `app/realtime-layer.tsx`                    | Router root layout: runs `useRealtime` and renders the global "It's a Match!" modal from socket events.                                          |
| `lib/socket.ts`                             | The one socket.io client: token-aware `auth` callback + refresh-on-`connect_error` reconnection.                                                 |
| `stores/socket-store.ts`                    | Realtime client state: connection status, online set, typing map, incoming-match (for the global modal).                                         |
| `components/app-header.tsx`                 | Authenticated shell header: Discover / Likes / Matches / Messages / Profile nav (+ an Admin link for admins) + theme toggle + logout.            |
| `dashboard/dashboard-page.tsx`              | `/app/profile`: the user's own profile view (moved under the app shell, now uses AppHeader).                                                     |

### client / src/lib · hooks · stores

| File                    | What / why                                                                                                                                                 |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lib/utils.ts`          | `cn()` — clsx + tailwind-merge, the class-combining helper every component uses.                                                                           |
| `lib/api.ts`            | THE axios instance: attaches the in-memory access token, single-flight refresh on 401 with retry, `ensureSession()` bootstrap, `getApiError()` normalizer. |
| `lib/categories.ts`     | The 8-category taxonomy (ids, names, icons, literal tone classes — Tailwind can't see dynamic class names) + avatar gradient palette.                      |
| `hooks/use-reveal.ts`   | IntersectionObserver hook that adds `.in-view` once; respects reduced motion.                                                                              |
| `stores/theme-store.ts` | Persisted Zustand store owning light/dark; applies `data-theme` to `<html>`; contract shared with the index.html pre-paint script.                         |
| `stores/auth-store.ts`  | In-memory session state (user, access token, status). Deliberately NOT persisted — the refresh cookie restores sessions.                                   |
| `tests/setup.ts`        | RTL cleanup + jest-dom matchers for client tests.                                                                                                          |

Also: `components/form-field.tsx` (label + control + error line), `components/ui/password-input.tsx` (show/hide toggle), `vitest.config.ts` (jsdom test runner config).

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

| File                                | What / why                                                                                                                                                     |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `journal/01-scaffolding.md`         | Phase 0 journal: monorepo choice, server spine, pitfalls (AirPlay port 5000!), interview Q&As.                                                                 |
| `journal/02-design-system.md`       | Phase 1 journal: Tailwind v4 token architecture (`@theme inline`), theming layers, CVA patterns, FOUC fix, interview Q&As.                                     |
| `journal/03-auth.md`                | Phase 2 journal: two-token design, rotation + family reuse detection, single-flight refresh, cookie scoping, interview Q&As.                                   |
| `journal/04-profiles-onboarding.md` | Phase 3 journal: one shared taxonomy, partial PATCH design, server-side completion checks, upload safety, guard chain, interview Q&As.                         |
| `journal/05-listings-browse.md`     | Phase 4 journal: aggregation browse ($lookup/$facet), regex-vs-text-index call, URL-as-state, nested-button pitfall, interview Q&As.                           |
| `journal/06-swipe-engine.md`        | Phase 5 journal: compatibility scoring, unique-index business rules, canonical-pair matches, Motion drag physics, daily limits, interview Q&As.                |
| `journal/07-realtime-chat.md`       | Phase 6 journal: two-transports-one-service, socket JWT handshake, presence counting, membership authz, token-on-reconnect, interview Q&As.                    |
| `journal/08-sessions-reviews.md`    | Phase 7 journal: server-owned state machine, recompute-on-write ratings, idempotent endorsements, optionalAuth, interview Q&As.                                |
| `journal/09-premium-billing.md`     | Phase 8 journal: provider-interface payment seam, isPremium as the single flag, "see who liked you" gating, live plan sync, interview Q&As.                    |
| `journal/10-seed-polish.md`         | Phase 9 journal: the deterministic email-keyed relationship graph, seeding through real invariants, recompute vs placeholder ratings, interview Q&As.          |
| `journal/11-admin-moderation.md`    | Phase 10 journal: router-level role gating, soft-ban via short access tokens + token revocation, self/admin suspend guards, stats in parallel, interview Q&As. |
| `journal/12-deployment.md`          | Phase 11 journal: single-container same-origin serving, the SPA fallback, trust-proxy + secure cookies, the multi-stage image, deploying without local Docker. |
| `deployment.md`                     | Deployment runbook: architecture, the Docker build, required env, Render Blueprint steps, health checks, seeding, trade-offs.                                  |
| `journal/FILE_MAP.md`               | This file.                                                                                                                                                     |
