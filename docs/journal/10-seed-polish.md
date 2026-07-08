# 10 — Seed polish: a demo world that looks alive

> **Phase goal:** a fresh `pnpm seed` should populate _every_ screen. Not just
> users and listings, but real matches with conversations, scheduled and
> completed sessions, reviews that move the ratings, endorsements, and a
> who-liked-you queue — all deterministic, all serving through the real API.

---

## What was built

- **33 users**: the prototype's hero cast + 3 demo accounts, plus an 18-strong
  "volume" cast built by a compact `extra()` helper (one skill each way, a
  generated bio) so the discover deck and grids never look empty.
- **A deterministic relationship graph** in `seed-data.ts`, keyed by email:
  `SEED_MATCHES`, `SEED_LIKES`, `SEED_CONVERSATIONS`, `SEED_SESSIONS` (with
  inline reviews), `SEED_ENDORSEMENTS`. `run-seed.ts` resolves the emails to ids
  and inserts 41 swipes, 16 matches, 13 messages, 9 sessions, 6 reviews and 12
  endorsements.
- **Tests**: 2 new (93 total) asserting the graph counts and that the seeded
  matches / who-liked-you / reputation actually serve through the API.

---

## Keyed by email, resolved to ids

Seed relationships can't reference Mongo ObjectIds — they don't exist until the
users are inserted. So the graph is authored against the one stable human key
each user already has: their email.

```ts
export const SEED_MATCHES: SeedMatch[] = [
  { a: 'maya@skillder.app', b: 'diego@skillder.app', daysAgo: 20 },
  { a: 'user@skillder.app', b: 'diego@skillder.app', daysAgo: 12 },
  // …
];
```

`run-seed` inserts the users, builds an `email → id` map, and every relationship
resolves through a tiny `id(email)` helper that **throws on an unknown email**.
That fail-fast is the whole safety net: a typo in a relationship (`diago@…`)
crashes the seed immediately instead of silently dropping a match. Sessions and
conversations resolve one step further — through `matchId(a, b)`, which throws if
the pair isn't actually matched — so you physically cannot author a conversation
for two people who never matched.

## The seed obeys the same invariants the API does

The tempting shortcut is to write Match documents directly and skip the swipes.
But a match, in this system, is a _consequence_ of two reciprocal likes — so the
seed creates both:

```ts
swipeDocs.push({ swiper: a, target: b, direction: 'like', createdAt: … });
swipeDocs.push({ swiper: b, target: a, direction: 'like', createdAt: … });
// …then the Match, stored on the canonical pair:
{ ...canonicalPair(id(m.a), id(m.b)), createdAt: … }
```

This matters for correctness, not just tidiness. Because the swipes exist, the
discover deck's "exclude people I've already swiped" logic behaves — matched
users don't reappear in your deck — and the who-liked-you query has real swipe
rows to read. The seed reuses `canonicalPair` (the same helper the swipe service
uses) so seeded matches are byte-for-byte what the app would have written. The
test asserts `swipes === matches * 2 + likes`, which only holds if this
discipline is kept.

## Who-liked-you, seeded honestly

The premium demo account's headline feature needs data to show. So `SEED_LIKES`
carries one-way likes — people who liked someone but haven't been liked back:

```ts
{ from: 'oliver@skillder.app', to: 'premium@skillder.app', direction: 'super' },
{ from: 'tomh@skillder.app',   to: 'premium@skillder.app' },
// …five toward premium, two toward the free user
```

The invariant that makes these _pending_ likes (and not matches) is that the
target hasn't swiped the sender. The premium account's only swipes come from its
matches, so all five one-way likers surface in its "who liked you" grid — while
the free user, with two likers, sees only the count. The API test logs in as each
and asserts exactly that (5 profiles for premium, count 2 / no profiles for free).

## Ratings: recompute the reviewed, leave the rest

Seeding reviews raises the same question the reviews phase answered on write:
what happens to the denormalized `rating`? The seed makes the same choice —
after inserting reviews it calls the real `recomputeRating` for each reviewed
subject, so their rating reflects genuine reviews (`4.7`, count `3`), consistent
with the review documents that back it.

The subtlety is _who_ gets reviewed. If the hero cast (Diego at 4.8/41) got a
single seeded review, recompute would drop them to 5.0/1 — reading like they
_lost_ reputation. So seeded reviews are aimed only at the demo accounts, giving
them three real reviews each; the prototype cast keeps its impressive placeholder
counts (their history predates the platform's own review tracking, which is a
perfectly ordinary state for a real product). Reviewed users are consistent;
un-reviewed users are aspirational — and nobody visibly regresses.

## Small realism touches

- **Unread badges.** Each seeded message is marked read on arrival
  (`readAt = createdAt`) _except_ ones flagged `unread`, which stay `null`.
  Placing an unread final line from the partner in the demo accounts' key
  conversations means the inbox shows a badge on load — the app looks used.
- **Staggered time.** Matches, messages and sessions carry real `createdAt` /
  `scheduledAt` offsets (days ago / minutes ago / days from now), so "most
  recent" sorting, "46m" timestamps, and upcoming-vs-completed sessions all read
  naturally rather than everything sharing one boot timestamp.

---

## Commands run

```bash
pnpm typecheck && pnpm lint && pnpm format   # green
pnpm test          # 93 green (2 new seed tests)
pnpm build
pnpm seed          # 33 users · 41 swipes · 16 matches · 13 messages · 9 sessions · 6 reviews · 12 endorsements
```

Browser E2E on the free demo account: 3 matches, an inbox with an unread badge
and an unmessaged match's "Say hello" placeholder, a reputation of 4.7 (3),
console clean.

---

## Pitfalls hit or avoided

1. **Referencing ids that don't exist yet.** Relationships are authored against
   emails and resolved after insert; an unknown email throws rather than
   silently no-ops.
2. **A conversation for an unmatched pair.** `matchId(a, b)` throws if the pair
   has no Match, so the graph can't drift into an impossible state.
3. **Faking matches without swipes.** Skipping the underlying swipes would break
   the discover exclusion and leave who-liked-you empty. Every match seeds its
   two likes; the test pins the arithmetic.
4. **Regressing a famous profile's rating.** Recompute-on-write means a single
   seeded review would crater a placeholder count. Reviews target the demo
   accounts; the hero cast keeps its history.
5. **Everything timestamped "now".** Without staggered dates, sorting is
   arbitrary and every "sent 0m ago". Real offsets make the demo legible.

---

## Interview-style questions

**Q1. Why key the seed graph by email instead of ObjectId?**
Ids don't exist until the users are inserted, and hard-coding them would be
fragile. Emails are the stable human key; `run-seed` resolves them through a map
and throws on any unknown address, so authoring mistakes fail loudly.

**Q2. Why create swipe documents when you could just insert the matches?**
Because a match is defined by two reciprocal likes. Seeding the swipes keeps the
data consistent with how the app produces it — the discover deck correctly
excludes people you've swiped, and who-liked-you has real rows to read. A test
asserts `swipes === matches*2 + likes` to enforce it.

**Q3. After seeding reviews, why do some users show "3 reviews" and others "41"?**
Reviewed users are recomputed from their actual review documents (truth), so
count matches reality. The hero cast keeps placeholder counts representing
pre-platform history. Only the demo accounts are reviewed, so no visible profile
regresses from a high count to a tiny one.

**Q4. How does the seed guarantee the premium "who liked you" screen isn't empty?**
`SEED_LIKES` adds one-way likes toward the premium account from people it hasn't
swiped back, which is exactly the definition of a pending like. Five surface as
profiles for premium; the free account sees only its count. The seed test logs in
as both and asserts it.

**Q5. How do you get a realistic unread badge in seeded data?**
Messages are marked read on arrival except ones flagged `unread`, whose `readAt`
stays null. Leaving the partner's latest line unread in a demo conversation makes
the inbox render a badge the moment you log in.
