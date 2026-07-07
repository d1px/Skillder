# 06 — The swipe engine and matching

> **Phase goal:** the heart of the product. A discovery deck that scores candidates by
> skill reciprocity, a Tinder-style card deck with real drag physics, per-day swipe
> limits for free users, mutual-like → match detection that can't double-fire or race,
> and a full-screen "It's a Match!" celebration.

---

## What was built

- **Server**: `Swipe` and `Match` models (each with a unique compound index),
  a pure `compatibilityScore` function, the `discover` queue (score + rank + premium
  boost), and `createSwipe` (daily limit → record → mutual-like → match).
- **Client**: the `SwipeDeck` (Motion drag physics, tilt, LIKE/NOPE/SUPER stamps,
  velocity throw, a two-card depth stack, round action buttons), the daily swipe
  counter, the animated match modal, a matches page, and a shared app header.
- **Tests**: 8 compatibility unit tests + 10 swipe/discover/match integration tests
  (70 server-side total).

---

## Compatibility: a pure function you can actually test

The scorer takes two profiles and returns 0–100. It's a **plain function** — no
database, no request — so it's unit-tested exhaustively and reasoned about in
isolation:

```
skills (60)       average of "they teach what I want" and "I teach what they want"
format (15)       can the sessions happen (Both bridges Online/In-Person)
location (15)     same city
availability (10) at least one shared time slot
```

Two design decisions worth defending:

1. **Skill reciprocity dominates (60/100).** This is a _barter_ platform — a gorgeous
   profile in your city means nothing if you can't trade skills. Coverage is scored
   both ways and averaged, so a one-sided fit ("they can teach me, but I'm useless to
   them") scores low.
2. **The score is symmetric.** `score(a, b) === score(b, a)` by construction, so both
   people in a match see the _same_ number. A test asserts this directly — asymmetry
   would be confusing ("why do I see 80% and they see 45%?").

Skill matching has three tiers: exact/substring name match ("react" ↔ "React &
TypeScript") = full credit; same category = half credit ("Portuguese" wanted, "Spanish"
offered — related, not the thing); no overlap = zero.

## Two indexes that ARE the business rules

The trickiest part of matching isn't the happy path — it's concurrency. Two rules are
enforced by **the database**, not application code:

- **One decision per person, ever.** `Swipe` has `unique: { swiper, target }`. A
  double-tap or a retry can't create two swipe rows; the second insert throws a
  duplicate-key error the service turns into a clean 409.
- **One match per pair, ever.** A match between A and B and a match between B and A must
  be the _same_ document. So the pair is stored **canonically** — `userA` is always the
  lexicographically smaller ObjectId — with `unique: { userA, userB }`. Even if both
  people's reciprocal likes land in the same millisecond, the `findOneAndUpdate` with
  `$setOnInsert` upserts exactly one match.

_Analogy:_ the unique index is a bouncer at the door who remembers every face. You can
push the "like" button as many times as you want; he only writes your name down once.

## What happens when you swipe (the core write)

```
POST /api/swipes { targetId, direction }
  1. load me (must be onboarded); reject self-swipe / unknown target
  2. if free plan: count today's swipes; 429 if at the 10/day cap
  3. Swipe.create(...)            ← unique index; duplicate → 409
  4. if like/super:
       find reciprocal like from target → me
       if found: upsert the canonical Match  ← the match!
  5. return { match, swipesRemaining }
```

The daily limit counts swipes since **UTC midnight** (a fixed, timezone-independent
reset — no "which day is it for this user" ambiguity). Premium accounts skip the check
entirely and get `swipesRemaining: null` (the client renders "Unlimited").

## The deck: drag physics without a physics library

Motion (formerly Framer Motion) gives us a `useMotionValue` for the card's `x`/`y` and
`useTransform` to derive everything else _reactively_ off the drag position:

```ts
const rotate = useTransform(x, [-380, 380], [-15, 15]); // tilt with drag
const likeOpacity = useTransform(x, [40, 130], [0, 1]); // LIKE stamp fades in
const passOpacity = useTransform(x, [-130, -40], [1, 0]); // NOPE stamp
```

No React re-renders happen during a drag — Motion writes these straight to the DOM on
the animation frame. On release, `onDragEnd` reads the gesture's **offset and
velocity**: past a distance threshold _or_ a hard flick (velocity > 600px/s) the swipe
commits and the card is flung off-screen; otherwise it springs back to center. A quick
flick works even if you barely moved the card — that's the velocity term.

**Buttons and drag share one path.** The round pass/super/like buttons call an
imperative `fling(direction)` exposed from the card via `useImperativeHandle`, the same
function `onDragEnd` calls. There's exactly one "commit a swipe" code path, whether you
dragged or tapped.

The **depth effect** is two non-interactive cards behind the front one, scaled and
offset with a CSS transform + transition. When the front card leaves, the next card's
transform recalculates and it smoothly rises to the top.

---

## Data-flow walkthrough: a mutual like

1. Léa drags Demo Premium's card right past the threshold (or taps the heart).
2. The card flings off; 220ms later `onDecision(profile, 'like')` fires the swipe
   mutation and advances the deck to the next card.
3. `POST /api/swipes` records Léa→Premium, then finds Premium's earlier like of Léa,
   and upserts the canonical Match.
4. The response carries `match`; the discover page opens the `MatchModal` and
   invalidates the matches query.
5. "It's a Match!" animates in — two avatars spring together over the mesh backdrop.
   "See your matches" routes to `/matches`, which now lists Demo Premium.

Verified exactly this in the browser, both accounts real, console clean.

---

## Commands run

```bash
pnpm --filter @skillder/client add motion
pnpm test          # 73 green (70 server / 3 client)
pnpm seed          # reset world incl. swipes/matches, reseed the cast
```

---

## Pitfalls hit or avoided

1. **Racing reciprocal likes.** Without the canonical-pair upsert, two simultaneous
   "like backs" would create two Match rows for one pair. Canonical ordering + unique
   index + `$setOnInsert` makes it impossible — proven by the "exactly one Match
   document" assertion.
2. **My own verification was the bug, not the code.** `querySelector('main h2')`
   reported the wrong card as "front" because the **behind** cards render first in the
   DOM (the front card is last, on top via z-index). I briefly thought the deck swiped
   the wrong person; a direct DB query showed the swipe was correct all along. Lesson:
   when the UI and your probe disagree, suspect the probe — I confirmed against the
   database before touching code.
3. **Optimistic deck advance vs. server truth.** The card leaves immediately on swipe
   (it feels instant), but `swipesRemaining` and match state come from the server
   response. If a swipe 429s (limit hit) after the card already left, the page surfaces
   the message and locks the deck — the UI reconciles to the server, it doesn't guess.
4. **Timezone-dependent limits.** "10 per day" counts from **UTC midnight**, not local
   time, so the reset is unambiguous and testable regardless of where the user is.
5. **Bundle weight.** Motion pushed the client bundle past 700KB. Fine for now; noted
   for the DevOps phase (route-level code splitting is the fix).

---

## Interview-style questions

**Q1. How do you guarantee two people can't create duplicate matches under load?**
The pair is stored canonically (smaller ObjectId first) with a unique compound index,
and matches are created with `findOneAndUpdate(..., $setOnInsert, { upsert: true })`.
Concurrent reciprocal likes both resolve to the same document key, so the database
serializes them into a single insert. Application code never has to lock or check-then-write.

**Q2. Why is the compatibility score a pure function separate from the query?**
Testability and clarity. Scoring logic is the product's opinion about who should meet
whom — it deserves exhaustive unit tests (symmetry, tier credit, weighting) that run in
milliseconds with no database. The discover service composes that pure function with
the data layer; each piece does one job.

**Q3. Walk through what makes a flick register as a like even without much drag.**
`onDragEnd` gets both `offset` (how far) and `velocity` (how fast). The commit
condition is `offset.x > threshold OR velocity.x > 600`. A fast flick has high velocity
even with small offset, so it commits — matching the muscle memory people have from
Tinder. Below both thresholds, the card springs home.

**Q4. Free users get 10 swipes a day. Where and how is that enforced, and why there?**
On the server, in `createSwipe`, by counting the user's swipes since UTC midnight before
recording a new one. It's server-side because it's a business rule about a paid feature
— a client-side counter would be trivially bypassed by calling the API directly. The
client's counter is just a mirror of the server's number.

**Q5. Why does the swipe card leave the screen before the server responds?**
Perceived performance. Waiting for a network round-trip before animating would make
every swipe feel laggy. The animation is optimistic; the server response then
reconciles the truthful state (remaining swipes, whether it was a match). If the server
disagrees — e.g. the daily limit was actually hit — the UI corrects itself rather than
pretending.
