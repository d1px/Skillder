# 10-minute video demo — script

Timestamped narration + actions. Pre-flight is the same as
[demo-script.md](demo-script.md): stack running, `pnpm seed` fresh, two
browser windows (A: `user@skillder.app`, B: `diego@skillder.app`), a terminal
on the repo, Postman open with the collection imported. Record at 1080p;
rehearse once — the timings are tight but real.

## 0:00–1:00 — Intro & the problem

_Face/voice over the landing page._

> "I'm Dip Mondal, and this is Skillder — a peer-to-peer skill exchange
> marketplace I built for CMS22204. The problem: learning is gated by money,
> but everyone is rich in something they could teach. On Skillder you trade
> skills directly — I teach you React, you teach me Spanish. It's a full
> production stack: Express 5 and MongoDB behind a typed API, a React 19
> front end, real-time sockets, three roles — free, premium, admin — and 143
> automated tests. Let me show you."

_Flash the README features table for two seconds._

## 1:00–2:30 — Registration, login, auth architecture

_Window A: Sign up with a fresh email — trigger a validation error first
(short password), then complete registration into the onboarding wizard;
complete two steps quickly._

> "Validation is one shared Zod schema — the form and the API literally
> import the same rules. Registration bcrypt-hashes the password and returns
> two credentials, which is the taught JWT flow upgraded: a 15-minute access
> token verified statelessly in middleware, and a 7-day httpOnly refresh
> cookie that rotates on every use — reuse of a spent token revokes the whole
> family, so a stolen token self-destructs. There's also a working
> forgot-password flow with single-use emailed links."

_Show DevTools → Application → the httpOnly cookie for two seconds._

## 2:30–4:30 — Listings, browse, search/filter/sort

_Log window A in as `user@skillder.app`. Visit `/browse` logged-out-style
first to show it's public._

> "Browse is public and database-driven: search-as-you-type, category and
> format filters, owner filters like minimum rating, sorting, pagination —
> all one MongoDB aggregation: match, `$lookup` the owner, sort, and a
> `$facet` that returns the page and the total in a single round trip."

_Type "react", flip category/format, open Maya's listing — point at rating,
reviews, endorsement chips, and the report links._

> "Every listing shows real reputation — reviews recompute a cached rating on
> write, so reads are free — and any member can report a listing or a user
> into the moderation queue you'll see later."

## 4:30–6:00 — The core loop: swipe → match → chat → session → review

_Window A on Discover: drag one card, use buttons for the rest; point at the
swipe counter. Like someone seeded to like back → match modal. Open Messages
next to window B (Diego)._

> "Free accounts get ten swipes a day — enforced server-side, the 11th call
> returns 429. A mutual like is a match, stored as a canonical pair with a
> unique index so racing swipes can't duplicate it. Chat is Socket.io:
> watch the typing indicator and read receipts across these two windows."

_Send messages both ways. Then: Schedule → propose session in A; accept in
B — A's card flips live; complete; leave a 5★ review; show the listing's
rating updated._

> "Sessions are a server-owned state machine — proposed, accepted, completed
> — illegal transitions are 400s, and completing unlocks the review that
> recomputes the rating you saw."

## 6:00–7:30 — Premium & admin

_Window A: Likes tab (locked teaser) → Go Premium → subscribe → faces
revealed, counter now Unlimited → like back → instant match. Then log in as
`admin@skillder.app` → Admin._

> "Monetisation: free users see how many people liked them, premium sees who
> — the server literally sends no profiles to free accounts, so there's
> nothing to un-blur in DevTools. Payments sit behind a provider interface
> with a mock provider, so Stripe drops in without touching this code. The
> admin console: live platform stats from aggregation pipelines, a
> report-moderation queue, user search with suspend — suspension revokes the
> user's tokens, so their session dies within one refresh — and listing
> removal."

_Resolve one report; suspend/reactivate one user quickly._

## 7:30–8:30 — Code walkthrough

_Editor: `server/src/middleware/auth.ts`, then `listing.routes.ts` →
`listing.service.ts`, then a test file._

> "The auth middleware is the lecture pattern — verify, attach `req.user`,
> next, fail closed — minus the session store, because the JWT verifies
> statelessly. Routes stay thin: this listings router declares paths,
> validation and guards; the service owns the business rules, which is why
> it's testable. And this is the sessions test suite driving the real API
> against an in-memory MongoDB — the state machine you just watched, pinned
> by tests."

## 8:30–9:30 — Deployment & repo

_Show the Dockerfile + `railway`/`render` config, the GitHub repo, the
Actions tab green, `git log --oneline` scrolling._

> "Deployment is PaaS-first, as the module teaches: the whole app ships as
> one Docker container — API, WebSockets, and the built SPA on one origin —
> deployed to Railway straight from GitHub with a health-checked, blue-green
> style switchover; the same image runs on EC2 for the IaaS story. CI runs
> lint, typecheck, all tests, the build, and the Docker image on every push.
> The history is ninety-plus conventional commits, and every phase has an
> engineering journal explaining the decisions."

## 9:30–10:00 — Testing demo & close

_Terminal: `pnpm test` (let the 143 land on screen). Postman: run Login, then
two folder requests, showing the green assertions._

> "143 tests — unit, integration through Supertest, plus React Testing
> Library on the client — and a manual test plan covering black-box cases,
> XSS pattern tests, and state-transition testing. This Postman collection
> exercises every endpoint; login captures the token automatically. Skillder:
> a full-stack, tested, deployed skill economy. Thanks for watching."
