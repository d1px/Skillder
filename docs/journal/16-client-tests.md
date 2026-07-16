# 16 — Client tests: closing the coverage gap

> **Phase goal:** the server had 114 tests; the client had 3. This phase brings
> React Testing Library coverage to the client's highest-stakes behaviour —
> the shared skill editor, the notification bell, premium gating, billing
> states, and the admin route guard — 19 client tests total, all green.

---

## What was built

Five new suites (16 tests), following the pattern the login-form suite set in
the auth phase: `vi.mock` the feature's api module at the boundary, wrap in
the real providers (`QueryClientProvider`, `MemoryRouter`), drive with
`userEvent`, assert through the accessibility tree (`getByRole`,
`getByLabelText`) rather than DOM internals.

| Suite                    | What it pins                                                                                            |
| ------------------------ | ------------------------------------------------------------------------------------------------------- |
| `skill-list-editor.test` | add/remove flows, shared-schema validation, case-insensitive dedupe, wanted mode hiding proficiency     |
| `notification-bell.test` | unread badge, feed rendering on open, mark-read fires only when unread                                  |
| `likes-page.test`        | free plan → locked teaser with the real count; premium → grid with like-back; premium empty state       |
| `premium-page.test`      | free → price/features + subscribe fires; active → renewal date + cancel fires; lapsed → "premium ended" |
| `require-admin.test`     | admin passes, user bounces to /app, anonymous bounces too                                               |

---

## Mock the seam, keep everything else real

Each suite mocks exactly one thing: the feature's own api module — the same
boundary the server's supertest suites treat as real from the other side.
Everything else is genuine: real components, real react-query mutations and
cache, real router navigation, real Zustand store (reset in `beforeEach`,
set per test to model free/premium/admin accounts).

That choice is what makes the tests say something. The likes-page suite
doesn't assert "the teaser component renders when `locked=true`" — it sets
`isPremium: false` in the real auth store, feeds `{ count: 3, profiles: [] }`
through the mocked hook (exactly what the server sends a free account), and
asserts a user sees "3 people like you" with no like-back buttons anywhere.
The premium-gating contract is now pinned from **both** sides of the wire:
the server test proves free accounts get no profiles; the client test proves
a profile-less payload renders as a teaser, not an empty grid.

One deliberate stub: `AppHeader` is replaced with an inert element in page
suites. Rendering it for real would drag in conversations, notifications and
logout wiring — three more mocks per suite to test a header that isn't the
subject. Isolation beats ceremony.

## The shared component pays its test debt once

`SkillListEditor` got the deepest suite because it's the highest-leverage
surface: one component now owns skill entry for both the onboarding wizard
and profile editing, so five tests (validation message, dedupe, add, remove,
mode differences) protect two user flows at once. That's the extraction from
the profile-editing phase paying out — before it, this coverage would have
needed writing twice and could drift apart.

The suite also documents behaviour that's easy to regress silently: the
dedupe check is case-insensitive ("react" duplicates "React"), and the error
copy comes from the shared Zod schema, so the assertion would fail if client
and server validation ever stopped sharing one source of truth.

## Guards are one render away from silent failure

`RequireAdmin` is nine lines that keep non-admins out of the console — the
sort of code nobody re-checks after writing. Its suite renders a real route
table and asserts all three postures: admin sees the console, a regular user
lands on the deck, an anonymous visitor likewise. If someone later inverts
the condition or forgets the null-user case, a test goes red instead of the
admin console going public (the server would still 403 every request — the
router-level gate from the admin phase — but the client shouldn't advertise
doors it can't open).

---

## Commands run

```bash
pnpm --filter @skillder/client test   # 19 green (6 files)
pnpm typecheck && pnpm lint && pnpm format && pnpm test   # 133 total green
```

---

## Pitfalls hit or avoided

1. **Testing render output instead of behaviour.** Every suite drives the
   component like a user (click, type, select) and asserts what a user would
   see or what boundary call fired — not component internals or class names.
2. **Mocking too much.** Only the api seam is mocked; store, query cache and
   router are real. Tests that mock everything pass forever and prove nothing.
3. **Mocking too little.** Rendering the real AppHeader inside page suites
   would demand three unrelated mocks per file. Stub the neighbour, test the
   subject.
4. **Shared state bleeding between tests.** The Zustand store persists across
   tests in a file — `beforeEach` resets it explicitly, the same discipline
   the server suites apply to the socket registry.
5. **Coverage theatre.** The 16 new tests target the surfaces where a
   regression is expensive and silent (money, gating, moderation access,
   shared editors) — not snapshot dumps of static pages.

---

## Interview-style questions

**Q1. What do you mock in a component test, and why there?**
The feature's api module — the exact seam the server tests approach from the
other side. Everything else (store, query client, router) stays real, so the
test exercises genuine state flow and only fakes the network.

**Q2. How is the premium gate tested end to end without E2E?**
By meeting at the contract: a server test proves free accounts receive
`profiles: []`; a client test proves that payload renders as the locked
teaser with the count and no like-back actions. Two cheap tests pin both
halves of one behaviour.

**Q3. Why does the skill editor deserve five tests when pages get three?**
Leverage. It's shared by onboarding and profile editing, so its regressions
break two flows, and its rules (schema validation, case-insensitive dedupe,
the 10-cap) are exactly the kind of logic that silently drifts. One suite now
guards both call sites.

**Q4. The server already 403s non-admins — why test the client guard?**
Defence in depth has a UX layer: the server protects the data, but the client
guard stops the app advertising an admin console it can't open. The test
covers all three postures, including the easy-to-forget anonymous case.

**Q5. How do these tests stay fast and deterministic?**
No network, no timers, no snapshots: mocked seams return plain objects,
queries have retries disabled, and assertions go through the accessibility
tree, which is stable across styling changes.
