# 05 — Listings, browse and search

> **Phase goal:** the shop window. A Listing model with proper indexes, one browse
> endpoint that filters/sorts/paginates **server-side** (including by fields that live
> on the owner, not the listing), owner-checked CRUD, the first seed script, and the
> prototype's browse + detail pages as real, URL-driven screens.

---

## What was built

- **Shared**: listing DTOs (`Listing`, `ListingDetail`, `Paginated<T>`), create/update
  schemas, and the browse query schema (CSV categories, coerced numbers, sort enum).
- **Server**: Listing model (weighted text index + category/createdAt compound index),
  aggregation-pipeline browse, public detail endpoint, create/update/delete with
  owner-or-admin enforcement, and denormalized `rating {average, count}` on User.
- **Seed v1**: `pnpm seed` — the prototype's 12-person cast with structured skills and
  ratings, 12 listings, and the three documented demo accounts
  (`admin|user|premium@skillder.app` / `skillder123`).
- **Client**: `/browse` (search-as-you-type, category/format/city/rating filters,
  sort, grid/list views, pagination, mobile filter sheet) and `/listings/:id`
  (breadcrumb, availability, review summary, owner sidebar). Both public.
- **Tests**: 15 new (52 server total) — filters, Both-inclusion, owner-field filters,
  rating sort, pagination stability, paused-listing hiding, ownership, id validation,
  seed integrity and idempotence.

---

## Why browse is an aggregation pipeline

Half the filters aren't on the listing at all: _city_ and _rating_ belong to the
**owner**. A plain `Listing.find()` can't see them. The pipeline:

```
$match    listing-level filters (isActive, category, format, q)
$lookup   join the owner from users (projecting only name/city/avatar/rating)
$unwind   one owner per listing
$match    owner-level filters (city regex, rating ≥ minRating)
$sort     createdAt | owner.rating.average | owner.rating.count  (+_id tiebreak)
$facet    { items: [skip, limit],  total: [count] }
```

`$facet` is the trick worth remembering: page items **and** the total count come from
the same filtered set in one database round-trip — no second count query that could
disagree with the page.

**Why `rating` is denormalized onto User:** reviews don't exist yet, but even when
they do, recomputing an average across a reviews collection on every browse request
would be a join-inside-a-join. The reviews phase will update `rating.average/count`
once per written review (writes are rare, reads are constant — classic
denormalization trade).

### Search: regex now, text index for later

The schema carries a weighted text index (`title:10, looking:5, blurb:1`), but browse
searches with an **escaped, case-insensitive regex**. Reason: `$text` matches whole
stemmed words only — a user typing `reac` or `spani` would see nothing, which is
fatal for search-as-you-type. Regex scans are fine at this data size; if listings hit
six digits, the text index (or Atlas Search) is the documented upgrade path. The
regex input is escaped (`escapeRegex`) so `.*+?` from users can't inject patterns or
blow up the engine.

One deliberate behavior: search also matches `looking` — searching "Spanish" finds
people who _teach_ Spanish **and** people who _want_ Spanish in return. The second
group is exactly who a Spanish speaker should trade with. (The test suite initially
assumed title-only matching and had to be corrected — the code was right.)

### Format filtering semantics

Filtering "Online" includes listings marked "Both" (`$in: [Online, Both]`) — someone
open to both formats _is_ available online. Filtering "Both" means literally both.
Same rule the prototype used.

---

## The URL is the filter state

On the browse page there is no filter useState tree — **`useSearchParams` is the
store**. `?q=pasta&categories=cooking&sort=rating&page=2` is shareable, survives
reload, and the back button walks through filter history. The search box is the one
exception: it keeps a local echo and only writes to the URL after a 300 ms debounce,
so the API isn't hit per keystroke. TanStack Query keys on the params object and
`keepPreviousData` holds the old page on screen (dimmed) while the next loads — no
skeleton flash between pages.

## Ownership, again

`PATCH/DELETE /api/listings/:id` load the document and compare `listing.user` to the
authenticated id (admins bypass). The test proves a stranger gets 403, the owner 200,
and an admin can delete. Also: `/:id` params validate against an ObjectId regex
first — `GET /api/listings/banana` is a clean 400, not a Mongoose CastError dressed
as a 500.

---

## Data-flow walkthrough: typing "pasta" into browse

1. Keystrokes update local state; `useDebouncedValue` waits 300 ms.
2. The debounced value writes `?q=pasta` into the URL (`replace: true` — typing
   shouldn't spam history), clearing `page`.
3. The params object changes → TanStack Query's key changes → GET
   `/api/listings?q=pasta&sort=recent&page=1`.
4. `validate({ query })` parses through the shared schema (Express 5's `req.query` is
   read-only, so the result lands on `req.validatedQuery`).
5. The pipeline runs with `title|blurb|looking ~ /pasta/i`; `$facet` returns one item
   - count 1.
6. The grid re-renders with Sofia's card; the old grid stayed visible (dimmed) during
   the fetch thanks to `keepPreviousData`.

---

## Commands run

```bash
pnpm seed          # 15 users, 12 listings into the dev DB
pnpm test          # 55 green (52 server / 3 client)
```

Browser E2E: `/browse` with seeded data → search "pasta" (URL updated, one result) →
detail page (breadcrumb, availability, rating summary, owner sidebar) → URL-driven
filters `?categories=language,cooking&format=Online&sort=rating` rendered three
chips and re-sorted.

---

## Pitfalls hit or avoided

1. **Nested `<button>` — caught by the browser console, not the compiler.** Read-only
   `StarRating` rendered disabled `<button>`s per star; the rating filter wrapped the
   whole thing in another button → invalid HTML, hydration warnings. Fix in the
   primitive: stars are buttons **only when interactive**, spans otherwise (better
   a11y too — a screen reader now hears one "4.9 out of 5 stars" image, not five
   dead buttons). Lesson: check the console even when everything "works".
2. **Double icons from composed badges.** `WantBadge size="lg"` renders its own swap
   icon; the detail page passed another as a child. Screenshot verification caught it.
3. **`$text` vs type-ahead.** The spec says "text index for search"; blindly using
   `$text` would have made search feel broken. Index kept, regex used, decision
   documented — say so rather than silently comply.
4. **Unstable pagination.** Sorts include an `_id` tiebreak; equal-rating rows would
   otherwise shuffle between pages.
5. **Seed passwords hashed once.** 15 bcrypt hashes of the same password would take
   ~4 s for zero benefit; one hash is reused. Real signups still hash per-user (the
   salt lives inside each bcrypt hash).
6. **CSV category parsing drops unknown values** instead of rejecting — a stale link
   with a renamed category still works, just narrower.

---

## Interview-style questions

**Q1. Why does filtering by city require an aggregation instead of `find()`?**
`city` lives on the User document, not the Listing. `find()` can only populate
_after_ matching, so you'd fetch everything and filter in JS — unpaginatable. The
pipeline joins first (`$lookup` + `$unwind`), then matches on the joined fields,
keeping filter + sort + pagination inside the database.

**Q2. What does `$facet` buy you over two separate queries?**
Atomicity and consistency: items and total are computed from the same snapshot of the
same filtered set. Two queries can disagree if a write lands between them, and cost
twice the filter evaluation.

**Q3. Why regex search when there's a text index on the schema?**
`$text` tokenizes and stems — it can't match partial words, so incremental searches
return nothing until a whole word is typed. For a type-ahead UX at this scale, an
escaped case-insensitive regex is correct; the text index documents the path for when
collection size makes scans expensive.

**Q4. How is the browse endpoint protected against regex injection?**
User input is escaped character-class-by-character before being compiled
(`escapeRegex`), and length-capped (80 chars) by the Zod schema. An attacker can't
inject `.*` wildcards or catastrophic backtracking patterns.

**Q5. Why keep filter state in the URL instead of React state?**
Shareability (paste a filtered search to a friend), refresh-survival, back/forward as
undo, and it makes the query cache key trivial — the same URL is always the same
data. Local state would need manual serialization to get any of that.
