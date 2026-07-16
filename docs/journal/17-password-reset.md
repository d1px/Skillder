# 17 — Password reset: the last dead button

> **Phase goal:** the login form has shipped a "Forgot?" button since the auth
> phase — it did nothing. Now it does: an emailed single-use link, hashed at
> rest, expiring in an hour, that sets a new password and signs out every
> existing session. Built almost entirely from parts earlier phases left lying
> around.

---

## What was built

- **Shared**: `forgotPasswordSchema` / `resetPasswordSchema` — validated on
  the server, driving the client forms, as always.
- **Server**: a `PasswordResetToken` model (hash-only storage, TTL cleanup,
  `usedAt`); `requestPasswordReset` (never reveals whether the email exists) +
  `resetPassword` (single-use, uniform errors, revokes all refresh tokens);
  `POST /api/auth/{forgot,reset}` behind the strict credential rate limiter; a
  reset email on the env-gated transport.
- **Client**: `/forgot-password` (email → always the same success card) and
  `/reset-password?token=…` (new password + confirm → success, uniform API
  errors, a no-token fallback), with the login form's "Forgot?" finally a link.
- **Tests**: 5 new (124 server / 143 total) — enumeration resistance, hash-only
  storage, the full change-once flow with session revocation, expired/unknown
  token uniformity, and the email contents.

---

## Assembled from existing primitives

The striking thing about this phase is how little new machinery it needed.
The token is `generateRefreshToken()` — the same 48 bytes of base64url entropy
refresh tokens use. Storage is `hashRefreshToken()` — the same sha256-only-
at-rest rule, so a database leak can't mint working reset links. Cleanup is a
TTL index — the same self-expiry the refresh-token and notification models
use. The email rides the phase-12 transport, so it's real over SMTP and
serialised-and-assertable in tests. Security infrastructure compounds: get
the primitives right once and the next feature is mostly composition.

The one new rule is `usedAt`: a reset link is **single-use**. The service
checks `usedAt === null` and stamps it after the password write, so a leaked
browser-history URL is worthless the moment it's been spent.

## The endpoint that must not answer the question

"Does this email have an account?" is exactly what `POST /auth/forgot` must
never reveal — otherwise it's a free account-enumeration oracle. So the
handler does the same thing in both worlds:

```ts
await authService.requestPasswordReset(email); // may quietly do nothing
sendOk(res, null, 'If that email has an account, a reset link is on its way');
```

Known email: token created, email sent (fire-and-forget — an SMTP outage must
not change the answer either). Unknown email: nothing happens. Identical
status, identical message, and the test pins the two responses byte-for-byte
equal while asserting exactly one token was actually created. The reset side
gets the same treatment: unknown, expired and used tokens all fail with one
message — a reset link is not an oracle either.

This is the login phase's uniform-401 lesson (`Invalid email or password`)
applied to a new door. The service internally returns the raw token so tests
can complete the flow; the HTTP layer never sends it anywhere but the email.

## Changing a password logs out the attacker too

The reason people reset passwords is usually "someone else might have it".
If a hijacked session survived the reset, the reset would be theatre. So the
final act of `resetPassword` is the phase-2 revocation hammer:

```ts
await RefreshToken.updateMany({ user: user._id, revokedAt: null }, { revokedAt: new Date() });
```

Every refresh-token family dies; every live session — the attacker's
included — fails at its next refresh, within one 15-minute access-token TTL.
The test proves it end to end: log in, hold the refresh cookie, reset the
password, and the old cookie's refresh comes back 401. Same mechanism as
admin suspension (phase 10): the soft-kill that short tokens make cheap.

Both endpoints sit behind the strict credential limiter — `forgot` is a spam
cannon without it, `reset` is a token brute-forcer.

---

## Data-flow walkthrough (verified in the browser)

1. Login → **Forgot?** → `/forgot-password`. Submit an email → the same
   "check your inbox" card, account or not.
2. The emailed link (`/reset-password?token=…`) opens the form; new password +
   confirm → **Password updated** card noting old sessions are signed out.
3. Proved against the live API: the old password now 401s, the new one logs
   in — and the token minted for the walkthrough was consumed on use.
4. Console clean; `pnpm seed` restored the demo credentials afterwards.

---

## Commands run

```bash
pnpm typecheck && pnpm lint && pnpm format   # green
pnpm test          # 143 green (5 new: password-reset suite)
pnpm build
```

---

## Pitfalls hit or avoided

1. **An enumeration oracle.** Different responses for known/unknown emails
   turn "forgot password" into "which emails have accounts?". One answer,
   always — pinned by comparing the two responses in the test.
2. **Raw tokens at rest.** Only the sha256 hash is stored; the raw token
   exists in the email and nowhere else. A DB dump can't reset anyone.
3. **Reusable links.** `usedAt` makes each link single-use; the second attempt
   with the same token is a 400, tested directly.
4. **Resets that don't evict sessions.** Revoking every refresh token is the
   half of a reset most implementations forget — the test holds a pre-reset
   cookie and watches it die.
5. **Unthrottled credential endpoints.** Both routes share the register/login
   limiter: 20 attempts per 15 minutes ends both spam and brute force.

---

## Interview-style questions

**Q1. Why does /forgot return success for an email with no account?**
Any difference in response is an account-enumeration oracle. The endpoint does
its work (or nothing) silently and answers identically; even an email-send
failure doesn't change the reply. The test asserts the two messages are equal.

**Q2. What makes a reset link safe to have in an email?**
It's 48 bytes of CSPRNG entropy (unguessable), stored only as a sha256 hash
(unmintable from a DB leak), single-use (worthless once spent), expiring in an
hour (a short window), and consumed over a rate-limited endpoint (no brute
force).

**Q3. Why revoke refresh tokens on reset?**
Because the threat model for "I'm resetting my password" is often "someone
else has my session". Revoking every family forces re-authentication
everywhere within one access-token TTL — the attacker's session dies with the
old password.

**Q4. How much new security code did this need?**
Almost none — that's the point. Token generation, hashing, TTL cleanup, the
revocation sweep, uniform error messaging and the email transport all existed
from earlier phases. The feature is composition plus one new rule (`usedAt`).

**Q5. Where's the expiry actually enforced?**
Twice. The service compares `expiresAt` on every attempt (authoritative), and
a TTL index deletes stale rows on Mongo's sweep (housekeeping). The check
can't rely on the sweep — TTL deletion runs on a ~minute cadence, not at the
moment of expiry.
