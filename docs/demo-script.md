# Demo runbook — face-to-face walkthrough

The exact click-path for presenting Skillder, in nine acts. Each act names the
accounts, the clicks, the one-line point to make, and the journal entry to
pivot to if questioned. Total runtime ~12 minutes at a relaxed pace.

## Pre-flight (5 minutes before)

```bash
pnpm --filter @skillder/server dev:db   # terminal 1 — ephemeral MongoDB (skip if using docker)
pnpm dev                                 # terminal 2 — API :4000 + client :5173
pnpm seed                                # fresh demo world (33 users, matches, chats, reviews)
```

- Open **two browser windows side by side** (one normal, one private/incognito)
  so realtime features can be shown across two live accounts.
- Password for every seeded account: **`skillder123`**.

| Window | Account              | Role in the demo                         |
| ------ | -------------------- | ---------------------------------------- |
| A      | `user@skillder.app`  | Free plan — limits, teasers, upgrades    |
| B      | `diego@skillder.app` | The match partner — realtime counterpart |
| A late | `admin@skillder.app` | Admin console finale                     |

**If anything gets into a weird state mid-demo: `pnpm seed` resets the world
in ~2 seconds.** Practice saying it — recovering confidently is a feature.

---

## Act 1 — Landing & design system (30s)

Window A, logged out → `/`.

- Point at the status chips (API + DB health — the envelope contract working).
- Visit `/design`: "every component, both themes, one Tailwind v4 token file."
- Toggle dark mode — no flash of wrong theme (the pre-paint script).

_Pivot: journals 01 (scaffolding), 02 (design system)._

## Act 2 — Sign up & onboarding (90s)

Window A → **Sign up** with a throwaway email.

- Show a validation error first (short password) — "the same Zod schema the
  server validates with, imported by the form."
- Complete the 5-step wizard: basics → photo (skip) → teach a skill → want a
  skill → preferences → lands in Discover.
- Mention: refreshing mid-wizard resumes; the server re-checks completeness —
  the wizard is UX, not enforcement.

_Pivot: journals 03 (auth), 04 (profiles), 14 (the shared skill editor)._

## Act 3 — Browse, listing detail, reputation (60s)

Still window A → `/browse` (public — open it logged out in window B to prove it).

- Search-as-you-type, category chips, format filter, sort by rating.
- Open Léa's listing: reviews, star rating, "N completed sessions",
  endorsable skill chips.
- "Ratings are denormalized — recomputed on write, read for free."

_Pivot: journals 05 (aggregation browse), 08 (reviews/reputation)._

## Act 4 — Discover: swipe, limits, match (90s)

Window A as `user@skillder.app`.

- Swipe with drag (tilt + LIKE/NOPE stamps), then with buttons.
- Point at "10 swipes left today" — free-plan cap, enforced server-side
  (a curl past the limit returns 429).
- Like someone seeded to like you back → **"It's a Match!"** modal.

_Pivot: journal 06 (swipe engine, canonical pairs, unique indexes)._

## Act 5 — Realtime chat & sessions (2 min, the centrepiece)

Window A: `user@skillder.app` → Messages → Diego. Window B: `diego@skillder.app`
→ Messages → Demo User.

1. Type in A — B shows the **typing indicator**, then the message lands live.
2. B replies — A's unread badge and thread update, read receipts flip ✓✓.
3. A proposes a **session** (Schedule → skills, time, note) — B's panel shows
   it live; B **accepts** — A's card flips to Accepted with no refresh.
4. B marks completed → A leaves a **5★ review** → open Diego's listing:
   rating recomputed, review visible.

_Pivot: journals 07 (sockets, presence, membership authz), 08 (state machine)._

## Act 6 — Premium: likes teaser → upgrade → instant unlock (90s)

Window A as `user@skillder.app`.

- **Likes** tab: the free teaser — real count, blurred faces, "the server sent
  `profiles: []`; there's nothing to un-blur in dev tools."
- Go Premium → subscribe (mock provider, instant) — badge, unlimited swipes
  and the likes grid all flip **without a reload**.
- Like someone back → instant match. Cancel the subscription → downgrade.

_Pivot: journal 09 (PaymentProvider seam, isPremium as the single flag)._

## Act 7 — Notifications (60s)

Window A stays on any page; in window B, Diego proposes a session to Demo User.

- A's **bell badge increments live** — no refresh (socket → query cache).
- Open the bell: typed rows, relative times, unread highlighting; opening
  marks all read; click a row → lands on the exact conversation.
- Mention email: welcome + match emails via the env-gated SMTP seam (Mailpit
  in docker; log-transport without it).

_Pivot: journal 13 (persist-then-push, actor/affected rule)._

## Act 8 — Profile editing (45s)

Window A → Profile → **Edit profile**.

- Change the bio, add a skill chip, save — dashboard reflects it instantly.
- "Same schema client and server; the skill editor is the same component the
  onboarding wizard uses."

_Pivot: journal 14._

## Act 9 — Admin console (90s)

Window A: log out, log in as `admin@skillder.app` → **Admin** (Shield icon —
only admins see it).

- Stats grid: live platform counts that match the seed.
- Search a user → **Suspend** → prove it: try logging in as them in window B
  (403 "account suspended"). **Reactivate** → login works again.
- Listings table: remove one → it vanishes from `/browse`.
- "Every route behind `requireRole('admin')` at the router — the nav link is
  cosmetic, the server is the boundary."

_Pivot: journal 11 (RBAC, soft-ban via token revocation)._

---

## Rapid-fire pivots (when they ask "how does X work?")

| Question smells like…        | Open                                      |
| ---------------------------- | ----------------------------------------- |
| Security / tokens / sessions | journal 03 + `token.service.ts`           |
| Database design / indexes    | journal 06 + `swipe.model.ts`             |
| Realtime / scaling sockets   | journal 07 + `socket/registry.ts`         |
| Payments / Stripe readiness  | journal 09 + `services/payment/`          |
| Testing strategy             | `server/tests/` (110+) + journal Q&As     |
| Deployment / production      | journal 12 + `Dockerfile` + `render.yaml` |

Every journal ends with interview-style Q&As — they were written for exactly
this conversation.
