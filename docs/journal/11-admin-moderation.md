# 11 — Admin console & moderation

> **Phase goal:** give the platform operators a console. Real platform stats, a
> searchable user table with suspend/reactivate, and listing moderation — all
> behind the `admin` role that has existed since phase 2 but never had a UI. The
> role finally does something end to end.

---

## What was built

- **Server**: an admin service (parallel stat counts, paginated/searchable user
  list, suspend/reactivate, listing list incl. paused + removal); `/api/admin/*`
  behind `requireAuth` + `requireRole('admin')`; a `suspended` flag on the user
  that login and refresh both honour.
- **Client**: an `/admin` console — a stats grid, a searchable user table with
  suspend/reactivate, and a listing table with removal — reached by a `RequireAdmin`
  route guard and an Admin nav link that only admins see.
- **Tests**: 6 new (99 total) covering authz, stats, search/pagination, the
  suspend→login-blocked→reactivate lifecycle, the self/admin guards, and removal.

---

## The role was always there; now it bites

`USER_ROLES` and `requireRole` shipped in phase 2, and listing CRUD has honoured
owner-**or-admin** since phase 4 — but nothing was admin-only. This phase adds
the first genuinely privileged surface, and the gate is applied **once, at the
router**, not per handler:

```ts
export const adminRouter: Router = Router();
adminRouter.use(requireAuth, requireRole('admin'));
adminRouter.get('/stats', adminController.stats);
// …every route below is now unreachable without the admin role
```

Router-level middleware means there's no way to add a handler that _forgets_ the
guard — a new route under `adminRouter` is admin-only by construction. The test
pins all three outcomes: 401 anonymous, 403 for a signed-in non-admin, 200 for an
admin.

One JWT subtlety surfaced in the tests: the access token carries the role, so
promoting a user to admin in the database doesn't upgrade a token that was
already issued. The test helper promotes **then logs in again** to mint a token
that actually says `admin`. That's the correct behaviour — role changes take
effect on the next token, exactly like the reputation/premium flags.

## Suspension: a soft-ban that short tokens make cheap

Suspending a user needs teeth without adding a database read to every
authenticated request. The design leans on the token architecture already in
place:

1. `suspended` is a flag on the user. **Login** checks it (after the password, so
   it can't be used to probe which emails exist) and returns 403.
2. **Refresh** checks it too and returns 403 — and suspending **revokes the
   user's refresh tokens** on the spot.

So a live session dies at its next refresh, which is at most one access-token TTL
(15 minutes) away, and no new session can start. `requireAuth` stays a pure JWT
verify — no per-request DB hit — and suspension is still effective within a
bounded, documented window. That's the standard trade for short-lived access
tokens: you accept a small revocation lag instead of checking a blocklist on
every call.

```ts
if (suspended) {
  await RefreshToken.updateMany({ user: target._id, revokedAt: null }, { revokedAt: new Date() });
}
```

## Moderation can't lock out the operators

Two guard rails live in the service, not the UI, because the UI can't be trusted
to enforce anything:

- **You can't suspend yourself** — a fat-fingered self-ban shouldn't be possible
  (400).
- **You can't suspend another admin** — moderation acts on members, not on the
  platform's own operators (403).

The client mirrors these (the action column shows a dash for your own row and for
admins), but the server is the source of truth; the test drives both rejections
directly.

## Stats: many counts, one round-trip's worth of latency

The overview is a handful of independent counts, so they run **in parallel** and
the endpoint waits once:

```ts
const [totalUsers, premium, suspended, admins, newThisWeek, …] = await Promise.all([
  User.countDocuments({}),
  User.countDocuments({ isPremium: true }),
  User.countDocuments({ suspended: true }),
  // …matches, sessions, completed sessions, reviews
]);
```

At this scale `countDocuments` per metric is perfectly fine and dead simple to
read; the documented scaling path (if the collections grew huge) is a single
`$facet` aggregation or a periodically-materialised stats doc. On the seeded demo
the numbers line up with the seed graph — 33 users, 3 premium, 16 matches, 6
completed sessions, 12 listings — which is a nice free sanity check on phase 9.

---

## Data-flow walkthrough: suspend and restore

1. Admin opens `/admin`. The Shield nav link only rendered because
   `user.role === 'admin'`; a non-admin who typed the URL would be bounced to
   `/app` by `RequireAdmin` (and blocked by the server anyway).
2. The stats grid loads; the user table searches as you type ("marco" → one row).
3. **Suspend** on Marco → `PATCH /admin/users/:id/suspend { suspended: true }`.
   The row flips to a red "Suspended" badge and his refresh tokens are revoked.
4. Marco's next login attempt returns **403** — verified live.
5. **Reactivate** → he can log in again (**200**). Round-trip confirmed in the
   browser and against the API, console clean.

---

## Commands run

```bash
pnpm typecheck && pnpm lint && pnpm format   # green
pnpm test          # 99 green (6 new admin tests)
pnpm build
```

---

## Pitfalls hit or avoided

1. **A privileged route without the guard.** Applying `requireRole('admin')` per
   handler invites a forgotten one. Router-level `use()` makes every admin route
   gated by construction.
2. **A stale token after a role change.** Promoting a user doesn't rewrite their
   existing JWT; the new role applies to the next token. The tests log in again
   after promoting.
3. **Suspension with no effect.** A flag alone lets a live session continue.
   Revoking refresh tokens + checking the flag on refresh kills it within one
   access-token TTL, without a per-request DB read.
4. **Probing emails via the suspend check.** Checking `suspended` before the
   password would leak which emails exist. It's checked after.
5. **A self-inflicted lockout.** Without the self/admin guards, an admin could
   suspend themselves or every other admin. Both are server-enforced 400/403.

---

## Interview-style questions

**Q1. Where is the admin boundary enforced, and why there?**
At the router: `adminRouter.use(requireAuth, requireRole('admin'))` gates every
route beneath it, so a new admin endpoint is protected by construction rather
than by remembering to add middleware. The client guard and hidden nav link are
convenience; the server is the boundary.

**Q2. How does suspending a user take effect if `requireAuth` never hits the DB?**
Login and refresh both reject suspended accounts, and suspending revokes the
user's refresh tokens. Their live access token still works until it expires
(≤15 min), then refresh fails — so access ends within one token TTL without
adding a per-request database lookup.

**Q3. Why check `suspended` after verifying the password?**
The same reason login returns a uniform error: checking before the password would
let someone probe which emails have (suspended) accounts. Order matters for not
leaking account existence.

**Q4. What stops an admin from locking everyone out?**
Server-side guards: you can't suspend your own account (400) or another admin
(403). Moderation targets members, never operators. The UI reflects this but
doesn't enforce it.

**Q5. Is `countDocuments` per stat a problem?**
Not at this scale — they run in parallel, so it's one round-trip of latency for a
handful of counts, and the code is trivial to read. If the collections grew large
the documented path is a single `$facet` aggregation or a periodically
materialised stats document.
