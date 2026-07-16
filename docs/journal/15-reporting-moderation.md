# 15 — Reporting: closing the moderation loop

> **Phase goal:** give members a voice in moderation. Anyone can flag a user or
> a listing; flags queue in the admin console with a status filter and
> resolve/dismiss actions; the stats grid counts the open queue. Phase 10 built
> the moderator's tools — this phase builds their inbox.

---

## What was built

- **Shared**: the report contract — reasons, target types, statuses,
  `createReportSchema`, `AdminReportRow` + paginated queue types, and the
  queue/resolve schemas.
- **Server**: a `Report` model with a unique `(reporter, targetType, targetId)`
  index; `POST /api/reports` (target must exist, no self-reports, duplicates
  409); admin queue endpoints under the existing role-gated router;
  `reportsOpen` joins the stats.
- **Client**: a `ReportModal` (reason + optional details + success state),
  report links on the listing detail sidebar (listing _and_ member), and a
  Reports section in the admin console with a status filter and per-row
  resolve/dismiss. The stale "matching arrives in the next phase" button on
  the listing sidebar became a real Discover link in passing.
- **Tests**: 3 new (117 total) — validation/authz, self/duplicate guards, and
  the queue lifecycle with resolved target labels.

---

## A report is a fact, not an action

The tempting design is "N reports auto-hide the listing". Deliberately not:
a report here **changes nothing about the target** — it creates a queue row
and stops. Suspension and listing removal already exist as explicit admin
actions (phase 10); reporting feeds the queue that informs them. Automatic
punishment via report-count is a brigading vector — five annoyed users
shouldn't be able to unlist anyone. The moderator stays in the loop by design.

The model enforces the one honest constraint at the database level, the same
unique-index-as-business-rule pattern as swipes and reviews:

```ts
reportSchema.index({ reporter: 1, targetType: 1, targetId: 1 }, { unique: true });
```

One flag per person per thing — re-reporting is a clean 409, so the queue
counts _people_, not clicks. Self-reports (your account, your listing) are
400s: you can't inflate a queue about yourself.

## Polymorphic targets without a polymorphic mess

A report points at a user _or_ a listing. Rather than two models or Mongoose
refPath gymnastics, the row stores `targetType` + a bare `targetId`, and the
admin queue resolves human labels **at read time, in two batched lookups**:

```ts
const [users, listings] = await Promise.all([
  User.find({ _id: { $in: userIds } }).select('name'),
  Listing.find({ _id: { $in: listingIds } }).select('title'),
]);
```

One page of reports costs two extra queries regardless of row count, and a
target that was deleted since (moderation works!) renders as `[removed]`
instead of breaking the row. Denormalising the label onto the report at write
time was the alternative — rejected because reports should show the target's
_current_ name, and stale labels in a moderation queue are actively misleading.

## The queue plugs into everything phase 10 built

No new authorization machinery: the queue endpoints live under the existing
`adminRouter`, so `requireAuth → requireRole('admin')` covers them by
construction — the test's 401/403/200 ladder is the same one admin stats
passed. `reportsOpen` is one more parallel count in `getStats`, one more card
in the grid. Closing a report is a guarded one-way move: only `open` reports
accept a resolution, the acting admin is recorded in `resolvedBy`, and a
second resolution attempt is a 400 — the same "state lives on the server"
discipline as the session machine.

## The browser test that fooled itself

Worth recording: the E2E initially "failed" — after clicking Resolve, the
server still counted three open reports, yet the report had vanished from the
page. The bug was in the test, not the code: the click targeted the first
button whose text started with "Resolve"… which was the **"Resolved" filter
tab**, not a row action. The list emptied because it was now filtering an
empty resolved-set. Scoping the click to the row (`row.querySelector`) made
everything line up: server count 3 → 2, stat card follows, row leaves the
open queue. Verification code is code — it has bugs too, and "the UI changed"
is not the same evidence as "the server changed".

---

## Data-flow walkthrough (verified in the browser)

1. A member opens a listing, hits **Report this listing** in the sidebar,
   picks a reason, adds a note, submits → success state ("with our
   moderators"). The same sidebar can report the member instead.
2. Admin console: **3 Open reports** in the stats; the Reports section lists
   all three with target labels, reasons, reporters, and dates.
3. **Resolve** on a row → it leaves the Open filter, the stat card drops to
   **2**, and the server agrees (`reportsOpen: 2`). Filter tabs slice by
   status. Console clean throughout.

---

## Commands run

```bash
pnpm typecheck && pnpm lint && pnpm format   # green
pnpm test          # 117 green (3 new report tests)
pnpm build && pnpm seed   # seed now includes 2 open demo reports
```

---

## Pitfalls hit or avoided

1. **Auto-acting on report counts.** Reports queue; humans act. Anything else
   hands moderation to whoever clicks fastest.
2. **A queue you can spam.** The unique index turns repeat reports into 409s —
   the count means "how many people", not "how many clicks".
3. **Stale target labels.** Labels resolve at read time (batched), so the
   queue shows current names and survives deleted targets as `[removed]`.
4. **Re-resolving a closed report.** Only `open` accepts a decision; the
   acting admin is recorded. Double-click safe, audit-friendly.
5. **A verification click that hit the wrong button.** Text-matching "Resolve"
   found the filter tab before the row action. Server-side assertions caught
   what the UI made look fine.

---

## Interview-style questions

**Q1. Why doesn't a reported listing get hidden automatically?**
Because report-count-as-verdict is a brigading vector. A report creates
evidence for a human decision; suspension and removal remain explicit admin
actions. The queue exists to make those decisions fast, not to replace them.

**Q2. How do you stop one user flooding the queue?**
A unique `(reporter, targetType, targetId)` index — the same
constraint-as-business-rule pattern as swipes. The second report of the same
thing is a 409, so queue size measures distinct concerned users.

**Q3. How does one table reference two different target collections?**
`targetType` + a bare id, with labels resolved at read time in two batched
`$in` lookups per page. Current names always, `[removed]` for deleted targets,
and no refPath complexity in the model.

**Q4. What secures the moderation endpoints?**
Nothing new — they mount under the phase-10 admin router, whose router-level
`requireAuth → requireRole('admin')` makes every route beneath it admin-only
by construction.

**Q5. What did the failed browser test teach?**
That verification code can lie: a text-matched click hit the "Resolved" filter
tab, emptied the visible list, and looked like success while the server still
held three open reports. Cross-checking the server (stats + queue API) exposed
it — UI state is a rendering of truth, not truth.
