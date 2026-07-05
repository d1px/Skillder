# 03 — Authentication: the full token lifecycle

> **Phase goal:** register/login/logout with a 15-minute access JWT held in memory, a
> 7-day rotating refresh token in an httpOnly cookie, refresh-token **reuse detection**,
> role guards, rate limits — and a client that refreshes silently without ever storing
> a token anywhere JavaScript-readable.

---

## What was built

- **Server**: `User` + `RefreshToken` models, token service (JWT + opaque refresh
  tokens), auth service (register/login/refresh/logout/me), thin controllers, Zod
  `validate` middleware, `requireAuth`/`requireRole` guards, per-endpoint rate limits.
- **Client**: axios instance with a **single-flight refresh interceptor**, in-memory
  auth store (Zustand), session bootstrap in the router's root loader, the split-screen
  auth page from the prototype with react-hook-form + the **same Zod schemas the
  server validates with**, a guarded `/app` route, and logout.
- **Tests**: 25 server tests (Supertest + mongodb-memory-server) covering every flow
  including rotation and reuse detection; 3 client tests (RTL) for the login form.
- **Docker-free dev DB**: `pnpm --filter @skillder/server dev:db` boots a real,
  ephemeral mongod on :27017 via mongodb-memory-server.

---

## The two-token design, in plain terms

One token can't be both _convenient_ and _revocable_:

- A **JWT access token** is self-contained — the server verifies its signature without
  a database read. Fast, but irrevocable until it expires. So it lives **15 minutes**.
- A **refresh token** is an opaque random string whose SHA-256 hash sits in MongoDB.
  Revoking it is one database write. It lives **7 days** and its only job is minting
  new access tokens.

_Analogy:_ the access token is a day-pass wristband — bouncers glance at it, nobody
phones the office. The refresh token is your membership card — checked against the
member register every time, and the register can strike you off.

### Where each one lives (and why localStorage is banned)

| Token   | Location            | Why                                                                                                                                                  |
| ------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Access  | JS memory (Zustand) | Gone on reload — fine, it's cheap to re-mint. Never in storage, so an XSS payload can't just read it out of localStorage.                            |
| Refresh | httpOnly cookie     | JavaScript literally cannot read it. Sent automatically, but **only** to `/api/auth/*` (`Path=/api/auth`), and never cross-site (`SameSite=Strict`). |

The cookie's `SameSite=Strict` + the JSON-only API + CORS locked to one origin is the
CSRF defence: a malicious site can neither attach the cookie cross-site nor read
responses.

### Rotation + reuse detection (the part worth an exam question)

Every refresh **spends** the token: the old one is marked revoked and a sibling is
issued in the same `familyId` (one family = one login session). The interesting case
is a **revoked token arriving again**:

```
login  →  RT1 (family F)
refresh(RT1) → RT1 revoked, RT2 issued          ← normal life
refresh(RT1) → RT1 is revoked ⇒ SOMEONE REPLAYED IT
             → revoke EVERY live token in family F
refresh(RT2) → 401 — even the "legitimate" holder is out
```

Why kill the whole family? At replay time you can't know whether the thief holds RT1
and the victim RT2, or the reverse. Killing the family logs _both_ out; the victim
logs back in with their password, the thief can't. The integration test
`detects reuse of a rotated token and revokes the whole family` walks exactly this
sequence. Only hashes are stored (`sha256`), so even a database dump yields no usable
tokens, and a TTL index (`expires: 0` on `expiresAt`) makes MongoDB itself garbage-
collect expired documents.

---

## The client side: refreshing without tears

### Single-flight refresh — `client/src/lib/api.ts`

When the access token expires, five in-flight queries can all get 401 at once. Naively
each would fire its own refresh — and with rotation, **the second refresh call would
look like token reuse and nuke the session**. The fix is one shared promise:

```ts
let refreshInFlight: Promise<string | null> | null = null;
refreshInFlight ??= axios.post('/api/auth/refresh', …)…
```

First 401 starts the refresh; the rest `await` the same promise; everyone retries with
the new token. The refresh call uses bare `axios`, not the `api` instance, so it can
never recurse through its own interceptor. Requests are tagged `_retry` so a second
401 (refresh genuinely failed) falls through to the caller instead of looping.

### Session bootstrap without flicker

On a hard reload the access token is gone (by design). The router's **root loader**
awaits `ensureSession()` — one refresh attempt — before anything renders, with a
branded `hydrateFallbackElement` during the wait. By the time `RequireAuth` runs, the
store is settled: no "flash of logged-out", no redirect loops.

### One schema, both sides

`registerSchema`/`loginSchema` live in `@skillder/shared`. The server's `validate`
middleware parses requests with them; the client's react-hook-form uses them via
`standardSchemaResolver`. The register form _extends_ the shared schema with
client-only fields (`confirmPassword`, `agree`) — the API never sees those.

---

## Data-flow walkthrough: what happens when I click "Log in"

1. react-hook-form runs `loginSchema` client-side; bad input never leaves the browser.
2. `POST /api/auth/login` → rate limiter → `validate` (same schema, server-side —
   never trust the client) → controller → service.
3. Service loads the user **with** `+passwordHash` (the field is `select: false`
   everywhere else) and `bcrypt.compare`s. Wrong email and wrong password return the
   **identical** 401 message, so attackers can't probe which emails exist.
4. Service creates a refresh token: raw value → cookie, sha256 hash → DB with a fresh
   `familyId`; signs a 15-min JWT.
5. Controller sets the cookie, sends `{ user, accessToken }` in the envelope.
6. Client stores both in the Zustand store (memory), navigates to `/app` (or back to
   the page that originally bounced you to `/auth`).
7. Every later API call carries `Authorization: Bearer <jwt>` via the request
   interceptor; at minute 15 the dance from the interceptor section begins.

---

## Commands run

```bash
pnpm --filter @skillder/shared add zod
pnpm --filter @skillder/server add bcrypt jsonwebtoken cookie-parser express-rate-limit
pnpm --filter @skillder/server add -D @types/bcrypt @types/jsonwebtoken @types/cookie-parser mongodb-memory-server
pnpm --filter @skillder/client add axios react-hook-form @hookform/resolvers zod
pnpm --filter @skillder/client add -D vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
pnpm test                                     # 28 tests green
pnpm --filter @skillder/server dev:db         # ephemeral mongod :27017 (no Docker)
```

Manual E2E in the browser: register → guarded dashboard → hard reload (session
restored from cookie) → logout → `/app` bounces to `/auth`. Console clean.

---

## Pitfalls hit or avoided

1. **Refresh tokens as JWTs** — the naive approach. A JWT refresh token can't be
   revoked without a blocklist (a DB lookup anyway), and it carries data it doesn't
   need. Opaque random strings + hashes are simpler _and_ safer.
2. **Storing raw refresh tokens in the DB.** A DB leak would hand out live sessions.
   Only sha256 hashes are stored; the raw value exists in exactly one place — the
   user's cookie jar.
3. **Two parallel refreshes = accidental self-lockout.** With rotation, the second
   concurrent refresh presents an already-spent token and trips reuse detection
   against your own users. The single-flight promise is not an optimization — it's
   correctness.
4. **The global test setup changed an old test's truth.** Once `tests/setup.ts`
   connected every suite to in-memory Mongo, the health test's `db: 'disconnected'`
   assertion became stale. Tests encode assumptions; changing shared fixtures means
   re-auditing them.
5. **TanStack `mutationFn` receives a second argument** (context), so
   `toHaveBeenCalledWith(input)` fails — assert on `mock.calls[0][0]`.
6. **Identical errors for bad email vs bad password**, and 403 vs 401 kept distinct:
   401 = "I don't know who you are", 403 = "I know exactly who you are — no".

---

## Interview-style questions

**Q1. Why keep the access token in memory instead of localStorage?**
localStorage is readable by any JavaScript on the page — one XSS hole and the token
walks out. Memory is lost on reload, but that's the httpOnly refresh cookie's job to
fix. The pairing gives short-lived convenience + long-lived restore with neither
token exposed to script _storage_ scraping.

**Q2. Walk me through what happens when a stolen refresh token is used.**
Whoever uses it first (thief or victim) rotates it. When the _second_ party presents
the now-revoked token, the server recognizes a replay, revokes the entire token
family, and both parties are logged out. The real user re-authenticates with their
password; the thief is left with nothing. Detection is possible _because_ rotation
makes every token single-use.

**Q3. Why does the refresh cookie have `Path=/api/auth`?**
Minimal exposure: the browser attaches it only to auth endpoints. Ordinary API
requests never carry it, so it can't leak through logs, proxies or misrouted
handlers, and no non-auth endpoint can be tricked into acting on it.

**Q4. Your login returns the same message for unknown email and wrong password. Why?**
User enumeration. Different messages (or measurably different timing) let an attacker
build a list of valid accounts to target. Same message, and bcrypt runs a comparison
in both branches, keeping responses uniform.

**Q5. Why bcrypt with cost 12, and what does the cost mean?**
The cost is exponential: each +1 doubles the work. 12 ≈ a quarter-second per hash —
imperceptible at login, catastrophic for someone brute-forcing millions of guesses
against a stolen hash table. bcrypt also salts automatically, so identical passwords
produce different hashes and rainbow tables are useless. (argon2id is the newer
recommendation; bcrypt@12 remains a solid, spec-mandated choice here.)
