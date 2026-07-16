# Module alignment — CMS22204 taught patterns ↔ Skillder

How every concept from the module's lectures (Express web application
framework; Software Testing, Code Improvement & Version Control; Deployment)
maps onto this codebase — where Skillder implements the taught pattern
directly, and where it deliberately upgrades it. Written for the face-to-face
demo: each section ends with the talk track.

> Skillder is the production build of the project scoped as "SkillForge" —
> same concept (peer-to-peer skill exchange, three roles), rebranded and
> extended.

---

## 1. Authentication — the taught pattern and the upgrade

**What the lecture teaches** (Express deck, auth labs): register → login →
`jwt.sign(payload, 'access', { expiresIn: 60 * 60 })` → store the token in
`req.session.authorization` → route-group middleware retrieves it, verifies
with `jwt.verify`, sets `req.user`, else 403. Session configured as
`session({ secret: "fingerprint", resave: true, saveUninitialized: true })`,
with helper functions `doesExist()` (duplicate check) and
`authenticatedUser()` (credential check).

**What Skillder keeps from that pattern — the skeleton is identical:**

| Taught concept                           | Skillder equivalent                                                                       |
| ---------------------------------------- | ----------------------------------------------------------------------------------------- |
| `/register` with duplicate check         | `POST /api/auth/register` — `doesExist` became a `User.findOne({ email })` → 409          |
| `/login` validating credentials          | `POST /api/auth/login` — `authenticatedUser` became `bcrypt.compare` → uniform 401        |
| `jwt.sign` with secret + `expiresIn`     | `token.service.ts` — `jwt.sign({role}, JWT_ACCESS_SECRET, {subject, expiresIn: 900})`     |
| Route-group auth middleware → `req.user` | `requireAuth` in `middleware/auth.ts` — verifies, attaches `req.user`, `next()`           |
| Verify failure → 403 JSON message        | Verify failure → 401 via the `ApiError` envelope (401 = who are you; 403 = `requireRole`) |
| Routers mounted per resource             | `app.use('/api/listings', listingsRouter)` etc. in `app.ts`                               |

**The deliberate upgrades, and why (the demo's "beyond the lecture" moment):**

1. **The token moved out of the server-side session and into the client, with
   a rotating refresh cookie behind it.** The lab stores the JWT in
   `req.session.authorization` — which means the server keeps per-user session
   state, and the JWT's main benefit (stateless verification) is unused.
   Skillder sends the access token in the response (client keeps it in memory
   only), and persistence comes from a 7-day **httpOnly, SameSite=Strict
   refresh cookie** scoped to `/api/auth`. `requireAuth` verifies the Bearer
   token with zero database reads.
2. **Refresh rotation with reuse detection.** Every refresh burns the old
   token and issues a sibling in the same "family"; presenting an
   already-used token revokes the whole family (`auth.service.ts`) — a stolen
   refresh token dies the moment either party uses it twice.
3. **bcrypt (cost 12)** for password hashing — the lab stores plain
   credentials in an array; Skillder never stores or logs a raw password, and
   the hash is `select: false` so it can't even leak by accident.
4. **Secrets from the environment, validated at boot** (`config/env.ts`) —
   the lab's literal `"access"` / `"fingerprint"` strings become
   `JWT_ACCESS_SECRET` (min 32 chars; production refuses to boot on the dev
   fallback).
5. **Uniform 401s** — login returns the same message for wrong-password and
   no-such-user, and the password-reset endpoints answer identically for
   known/unknown emails, so neither is an account-enumeration oracle.
6. **Role gating as separate middleware** — `requireRole('admin')` applied
   once at router level (`admin.routes.ts`), exactly the lecture's
   "route-group middleware" idea, hardened so no admin endpoint can be
   mounted unguarded. Premium is deliberately a _flag_, not a role — plans
   gate features, roles gate authority.

**Talk track:** "The lecture flow is register → login → sign a JWT → verify
it in middleware on protected route groups → `req.user` → next(). My code is
that exact flow — you can see it in `auth.service.ts` and
`middleware/auth.ts`. I made three upgrades: passwords are bcrypt-hashed, the
JWT is verified statelessly instead of sitting in an express-session, and
long-lived persistence is a rotating httpOnly refresh cookie with reuse
detection, so a stolen token self-destructs. There are 24 auth tests covering
rotation, reuse, and enumeration resistance."

## 2. CRUD routing — the taught structure, plus a service layer

The lab structure is `routes/users.js` with `router.get('/')`,
`get('/:email')`, `post`, `put`, `delete`, mounted with `app.use('/user',
...)`. Skillder's `listing` resource is the 1:1 equivalent — full CRUD with
`GET /api/listings`, `GET /:id`, `POST`, `PATCH /:id`, `DELETE /:id` — and
every other resource (users, swipes, matches, messages, sessions, reviews,
billing, notifications, reports, admin) follows the same router-per-resource
mounting in `app.ts`.

Beyond the lecture: **routes → controllers → services → models.** Routes
declare paths + validation + guards; controllers are thin HTTP adapters;
services own every business rule; models enforce data rules (unique compound
indexes as business constraints). PUT became PATCH where updates are partial
(profile editing sends only changed fields), and every input crosses a Zod
schema shared with the client — one definition of "valid" for both sides.

**Talk track:** "Same router-per-resource layout as the lab — see
`listing.routes.ts` — but I separated controllers from services so business
logic is testable without HTTP, which is why the server has 124 tests."

## 3. Testing — the lecture taxonomy, itemised

The testing lectures define manual (white/black/grey box) vs automation,
and four levels (unit, integration, system, acceptance). Where each lives in
Skillder:

| Lecture concept                                                                                             | Where it is in Skillder                                                                                                                                                                  |
| ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **White box** (boundaries, statement/condition coverage)                                                    | `compatibility.test.ts` (score bounds 0–100, empty/perfect/partial inputs), swipe daily-limit boundary (10th vs 11th swipe), token expiry windows                                        |
| **Black box** (inputs → observed outputs, form validation, usability)                                       | `docs/manual-test-plan.md` — executable test-case tables + usability checklist mirroring the lecture's criteria                                                                          |
| **Grey box — pattern testing** (the deck's `<script>alert("test")</script>` example)                        | The XSS/NoSQL-injection cases in the manual plan + `sanitize.ts` middleware stripping `$`/dotted keys + the hostile-body test in `health.test.ts`                                        |
| **Grey box — state transition** (the deck's login-states example)                                           | The session machine `proposed → accepted → completed/declined/cancelled`: server-owned transition table, illegal edges tested to 400 (`sessions.test.ts`), diagrammed in the manual plan |
| **Grey box — regression**                                                                                   | The full suite re-runs on every phase and every CI push; plus the regression checklist in the manual plan                                                                                |
| **Unit level**                                                                                              | Pure-function suites: compatibility scoring, token service, email builders                                                                                                               |
| **Integration level**                                                                                       | Supertest suites driving real HTTP against the Express app + in-memory MongoDB — every endpoint, auth and role failures included                                                         |
| **System level**                                                                                            | Browser end-to-end passes per phase (two live accounts, realtime events, full flows), scripted in `docs/demo-script.md`                                                                  |
| **Acceptance level**                                                                                        | The demo runbook is the acceptance walkthrough; seeded demo accounts are the acceptance fixtures                                                                                         |
| **Automation / CI**                                                                                         | GitHub Actions on every push: lint → format → typecheck → **143 tests** → build → Docker image build                                                                                     |
| **Best practices slide** ("continuous testing, involve users, small tests, metrics, don't skip regression") | Tests ran green at the end of every phase (journals record counts per phase); suites are small and per-feature; CI blocks regressions                                                    |

Note on tooling: the module names Jest; Skillder uses **Vitest**, which
implements the Jest API (`describe/it/expect`) — the tests read as Jest and
the choice is one sentence in the demo: "Vitest is the Jest-compatible runner
that shares Vite's config, so client tests use the same pipeline as the app."

## 4. Code improvement — refactoring vs optimization, with real diffs

The lecture: refactoring improves structure with behaviour unchanged;
optimization improves execution efficiency (better algorithms, remove
redundancy, minimise memory, optimise loops). Every example below is a real
commit in this repo's history — show `git log` and the diff live.

**Refactorings (structure, same behaviour):**

- `refactor(client): extract the skill chip editor` — the onboarding wizard's
  120-line add/validate/dedupe/chips block became the shared, controlled
  `SkillListEditor`, then profile editing reused it. DRY exactly as taught:
  one truth, two call sites, and the wizard was re-verified end-to-end after
  (refactor ⇒ retest — the regression lesson applied).
- The `unwrap()` envelope helper, `objectIdParams`, `requireMatchMember`,
  `notify()` — repeated logic extracted into shared utilities/middleware.
- Replacing `express-mongo-sanitize` (broken on Express 5) with a 20-line
  first-party middleware — removing a redundant dependency.

**Optimizations (efficiency, measured):**

- **Recompute-on-write ratings** — browse/discover read a cached
  `rating {average, count}` instead of aggregating reviews per request:
  the classic read-heavy/write-rare trade (journal 08).
- **Indexes as both speed and rules** — `{swiper, target}` unique,
  `{status, createdAt}` on reports, text+compound indexes on listings; the
  browse endpoint is one aggregation (`$lookup → $match → $sort → $facet`)
  returning a page + total in a single round-trip — filtering in the
  database, never in JavaScript.
- **Batched lookups over loops** — the admin report queue resolves target
  labels with two `$in` queries per page instead of one query per row
  (the lecture's "optimize loops," applied to I/O).
- **Route-level code-splitting** — the client entry chunk went 817 KB → 528 KB
  (`perf(client)` commit), with the animation library deferred until a match
  actually fires.

## 5. Version control — the taught commands, at project scale

The git lecture covers clone/status/add/commit/push/log/diff/reset/stash and
the GitHub round-trip. This repo is that workflow sustained across ~90
conventional commits (`feat/fix/docs/chore/refactor/test/perf/ci`), each one
logical change, telling the build story phase by phase — `git log --oneline`
_is_ the project timeline. Pre-commit hooks (husky + lint-staged) make
unformatted code uncommittable, and CI re-checks everything on push. All
commits are authored solely by Dip Mondal.

## 6. Deployment — PaaS as taught, IaaS as bonus

The deployment lecture: PaaS (Vercel, Railway) = NoOps "git push and it
runs"; IaaS (AWS, Azure) = full control, manual everything. Skillder ships as
one Docker container (API + realtime + built SPA, same origin), which slots
into both worlds:

- **PaaS (lecturer-taught):** Railway runs the container directly from
  GitHub — connect repo, set variables in the Variables tab, deploy,
  Observability for logs — precisely the lecture's Railway steps
  (`docs/deployment.md` has the walkthrough; `render.yaml` shows the same
  blueprint idea on Render). A Vercel option for the static client exists and
  is documented with its real cross-origin trade-off — see the deployment
  runbook — which is itself demo material: _knowing why the split needs
  care is worth more than doing it blindly._
- **IaaS (bonus):** the same image runs on any EC2 box with
  `docker run` — the runbook's generic-Docker-host section is the EC2 path.

**Strategies:** blue-green / canary / rolling as defined in the deck. What
this project actually uses is **blue-green in miniature**: Railway/Render
build the new container (green) while the old one (blue) serves traffic,
health-check `GET /api/health`, and switch over only on a 200 — failed
deploys never take traffic, and rollback is re-pointing at the previous
image. Canary and rolling are fleet-scale variants of the same idea; with one
instance, health-checked blue-green is the honest answer for "which one do
you use?"

## 7. Postman & curl — as taught

The labs test every endpoint with curl first, then Postman. Skillder ships
both: `docs/postman/skillder.postman_collection.json` (all endpoints in
folders, login auto-captures the token into `{{access_token}}`, envelope
assertions on every request) and `docs/api-testing.md` (a curl command for
every endpoint, in the register → login → protected-route order the labs
use).

---

## Viva preparation — predicted questions

**"Walk me through your authentication flow."**
Register hashes the password with bcrypt and returns two credentials: a
15-minute JWT access token (kept in client memory, sent as a Bearer header,
verified statelessly by `requireAuth`) and a 7-day opaque refresh token in an
httpOnly SameSite=Strict cookie scoped to `/api/auth`. When the access token
expires, `/api/auth/refresh` rotates the refresh token — old one revoked, new
sibling issued in the same family — and reuse of a spent token revokes the
whole family, which is the stolen-token defence. It's the lecture's
register→login→sign→verify→`req.user` flow with the session store replaced
by stateless verification plus a hardened cookie.

**"Why MongoDB over PostgreSQL?"**
The domain is document-shaped: a profile owns embedded arrays of skills and
preferences read together on every card — one document, no joins on the hot
path. Where relational discipline matters I get it from unique compound
indexes (one swipe per pair, one review per session-reviewer, canonical match
pairs) enforced by the database, and from aggregation pipelines for the
report-heavy admin queries. Mongoose adds schema validation on top. Postgres
would also work; for this access pattern Mongo means fewer joins and a schema
that mirrors the UI.

**"How does your search and filtering work?"**
`GET /api/listings` builds one aggregation pipeline from the query string:
match on listing fields (escaped case-insensitive regex over
title/blurb/looking, category `$in`, format with Both-inclusion), `$lookup`
the owner to filter on owner fields (city, minimum rating), `$sort` by the
chosen key, then `$facet` runs pagination and the total count over the same
filtered set in one round-trip. All in the database — the API never loads
the collection into JavaScript to filter it.

**"What testing did you do?"**
143 automated tests — 124 server (Supertest integration against a real
in-memory MongoDB, plus pure unit suites) and 19 client (React Testing
Library, mock-the-seam) — run on every push by CI, plus a manual test plan
(black-box tables, XSS/injection pattern tests, the session state-transition
matrix, regression checklist) and per-phase browser end-to-end passes. That
covers the module's unit/integration/system/acceptance levels and the
white/black/grey-box taxonomy — the mapping table is in
`docs/lecturer-alignment.md`.

**"How did you deploy this?"**
One Docker container serving API, WebSockets, and the built SPA same-origin;
MongoDB Atlas external. Railway (PaaS from the lectures) builds and runs it
straight from GitHub with health-checked blue-green-style switchover; the
same image runs on EC2 for the IaaS story. CI builds the image on every push
so a broken Dockerfile can't reach a deploy.

**"Show me your GitHub repo."**
Open, in order: `git log --oneline` (the phase story in conventional
commits), the README (features table + architecture diagram), one vertical
slice end-to-end (`report.routes.ts` → controller → service → model → its
test), the green Actions run, and `docs/journal/` — a per-phase engineering
journal with the decisions and pitfalls.

**"What would you improve with more time?"**
Real Stripe behind the existing `PaymentProvider` seam (webhooks — the seam
means no other code changes); OAuth via the documented Google/GitHub plan;
Playwright to automate the browser E2E that's currently a scripted manual
pass; Redis socket adapter + a materialised stats document at scale; and
message-notification coalescing. Each is listed with its design in the
journals — the improvements are scoped, not vague.
