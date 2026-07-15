# 14 — Profile editing: one editor, two owners

> **Phase goal:** stop treating the profile as write-once. Onboarding built it;
> now `/app/profile/edit` lets you change everything — name, bio, city, skills,
> preferences, photo — through the same validation the wizard uses, with the
> skill editor extracted into a component both flows share.

---

## What was built

- **Shared**: `name` joins `updateProfileSchema` — display names are editable
  after signup (min 2 / max 80, same partial-PATCH semantics as every other
  field).
- **Client**: `SkillListEditor`, a controlled add/remove chip editor extracted
  from the onboarding skills step; the wizard step becomes a thin wrapper
  (state + Continue button) around it. A new `/app/profile/edit` page composes
  two editors with basics, preferences, and an immediate-upload photo block;
  the dashboard gains an **Edit profile** button.
- **Tests**: a server test pinning that `PATCH /users/me` updates the display
  name and rejects a blank one (13 users tests total).

---

## Extract, don't duplicate — but don't break the wizard either

The edit page needs exactly what the onboarding skills step already had: an
add-row (name + category + optional proficiency), Zod validation, duplicate
detection, chips with remove, a 10-skill cap. Copying it would fork ~120 lines
of UI that must never drift. So the editor moved to
`components/skill-list-editor.tsx` as a **controlled component**:

```tsx
interface SkillListEditorProps {
  mode: 'offered' | 'wanted';
  skills: SkillOffered[];
  onChange: (skills: SkillOffered[]) => void;
}
```

The split of responsibilities is the point: the editor owns only its add-row's
local state (draft name, selected category, validation error); **the list
belongs to the caller**. The wizard step keeps its own state + save-per-step
mutation + Continue semantics; the edit page keeps two lists in page state and
saves them in one PATCH. Same organs, different bodies.

Refactoring a verified flow demands re-verification, so the wizard got a full
fresh-account walk after the change: basics → photo skip → offered skill added
(chip persisted server-side) → wanted skill → preferences → landed on
Discover. Console clean.

## The same schema on both ends of the wire

The edit page validates the assembled payload with `updateProfileSchema` —
the exact schema the server's `validate` middleware runs — before sending:

```ts
const parsed = updateProfileSchema.safeParse(payload);
if (!parsed.success) {
  setFormError(parsed.error.issues[0]?.message ?? 'Check the highlighted fields');
  return;
}
saveMutation.mutate(parsed.data);
```

This is the register-form pattern paying out again: the client can't invent
its own idea of "valid" because it imports the server's. Emptying your skills
list fails client-side with the same "Add at least one skill" the API would
return, and the server still re-checks everything — the client copy is UX,
not enforcement.

Adding `name` to the schema was deliberately additive: one optional key in the
partial object. Every existing PATCH caller is untouched; `user.set(input)`
applies it like any other field, and the new test pins both directions
(rename works, a blank name 400s).

## Wanted skills ride with a dummy proficiency

The editor's chip model is `SkillOffered` (name, category, proficiency), but
wanted skills have no proficiency. Rather than a union type through the whole
component, wanted lists ride with a placeholder — `proficiency: 'beginner'` —
that the editor never renders in wanted mode and callers strip on save:

```ts
skillsWanted: wanted.map(({ name, category }) => ({ name, category }));
```

One component, one internal shape, and the wire format stays exactly what the
API expects. The alternative (generics or a discriminated union) would double
the surface for a field nobody displays.

## Two save rhythms on one page

The page has two mutation tempos, matching how the data behaves:

- **The photo saves immediately** on file pick — uploads are their own
  request anyway (multipart), a failed upload shouldn't block text edits, and
  the preview updating instantly is the feedback users expect.
- **Everything else batches** into one `Save changes` PATCH, then navigates
  back to the profile.

Both success paths write the fresh profile straight into the `['me']` query
cache (`setQueryData`), so the dashboard renders the new state without a
refetch — and the form itself is keyed by `profile.id`, so its `useState`
initialisers re-run if a different user's profile ever loads.

---

## Data-flow walkthrough (verified in the browser)

1. Dashboard → **Edit profile**. Every field arrives pre-filled from `useMe()`.
2. Change the bio, add "Ukulele · music" in the offered editor — the chip
   appears alongside the existing ones; the wanted list is untouched.
3. **Save changes** → one PATCH; the API responds with the full profile; cache
   updated; back on the dashboard the new bio and Ukulele render immediately.
4. `GET /users/me` over curl confirms the write hit MongoDB, not just the cache.
5. Fresh-account wizard walk (post-refactor): the extracted editor drives both
   skills steps; onboarding completes to Discover. Console clean throughout.

---

## Commands run

```bash
pnpm typecheck && pnpm lint   # green
pnpm --filter @skillder/server test users   # 13 green (1 new name test)
pnpm test && pnpm build       # full gauntlet green at commit time
```

---

## Pitfalls hit or avoided

1. **Forking the skill editor.** Two hand-maintained copies of validation +
   chips would drift on the first tweak. Extraction with a controlled contract
   keeps one truth; the wizard wrapper stayed under 50 lines.
2. **Refactoring a verified flow without re-verifying.** The wizard was
   re-walked with a fresh account after the extraction — "typecheck passed"
   is not "the wizard still works".
3. **A second validation dialect.** The edit form validates with the imported
   server schema, not hand-rolled rules — same messages, zero drift.
4. **Stale dashboard after saving.** Both mutations `setQueryData` the `['me']`
   cache; without that the dashboard would show old data until the next
   refetch window.
5. **Letting edits empty a matchable profile.** The list schemas' `min(1)`
   applies on PATCH too — you can't save yourself into an unmatchable state
   that onboarding's completeness check would have refused.

---

## Interview-style questions

**Q1. Why extract the skill editor instead of copying it into the edit page?**
Because the two copies must agree forever — validation, dedupe, the 10-skill
cap, the chip UI. A controlled component with `skills`/`onChange` moves the
shared 90% into one file while each owner keeps its own save semantics: the
wizard saves per step, the edit page batches one PATCH.

**Q2. The server already validates — why run the schema client-side too?**
For the user, not for safety. The imported schema gives instant, identical
error messages without a round-trip; the server still enforces everything.
One source of truth, two checkpoints.

**Q3. How does a proficiency-less wanted skill go through an editor built on
`SkillOffered`?**
It carries a dummy `proficiency: 'beginner'` internally — never rendered in
wanted mode, stripped in the save mapper. One internal shape beats threading a
union type through a component that never shows the field.

**Q4. Why is the photo saved immediately but text batched?**
They're different requests with different failure modes: multipart upload vs
JSON PATCH. Instant avatar feedback matches user expectations, and an upload
error shouldn't hold the rest of the form hostage. Text edits batch so Cancel
means "nothing happened".

**Q5. What keeps the dashboard fresh after saving?**
The mutations write the server's response into the `['me']` query cache
directly — the same envelope `useMe()` would fetch — so navigation back
renders new data with zero extra requests.
