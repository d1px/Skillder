# 04 — Profiles, onboarding and uploads

> **Phase goal:** turn a bare account into a matchable profile — a five-step wizard
> (basics → photo → skills taught → skills wanted → preferences) backed by
> `/api/users/me`, with photo uploads that work on Cloudinary in production and plain
> disk in dev, and route guards that make skipping onboarding impossible.

---

## What was built

- **Shared contract**: the canonical taxonomy moved into `@skillder/shared` —
  `CATEGORY_IDS`, `PROFICIENCY_LEVELS`, `SESSION_FORMATS`, `AVAILABILITY_SLOTS` — plus
  skill/preferences/profile schemas and the `UserProfile` DTO. `AuthUser` gained
  `onboardingCompleted` and `avatarUrl`.
- **Server**: extended User model (bio, city, avatar, skills subdocuments,
  preferences, `onboardingCompleted`), `GET/PATCH /api/users/me`,
  `POST /api/users/me/avatar` (Multer 2 → Cloudinary or disk),
  `POST /api/users/me/onboarding` with a server-side completeness check.
- **Client**: the `/onboarding` wizard (5 steps, progress bar, per-step saves), a
  `RequireOnboarded` guard, avatar component that renders photos or initials, and a
  real profile dashboard with loading/error states.
- **Tests**: 12 new integration tests (37 total server-side) — partial updates,
  validation limits, privilege-escalation stripping, completeness rules, upload
  accept/reject paths, static file serving.

---

## One taxonomy to rule them all

Until now the category list lived in the client. That was fine while it was only
paint — but the moment the API validates `skillsOffered[].category`, two copies means
two truths. Now:

```
@skillder/shared CATEGORY_IDS ──┬─▶ Mongoose schema enum      (storage refuses bad data)
                                ├─▶ Zod schema (validate mw)  (API refuses bad requests)
                                └─▶ client Select options +   (UI can only offer valid choices)
                                    CategoryBadge tone map
```

Adding a ninth category is a one-line change in shared; TypeScript then _forces_ the
client's `CATEGORIES` record to add presentation for it (it's `Record<CategoryId, …>`),
and the API/DB accept it automatically.

## The PATCH design: one endpoint, five steps

Each wizard step saves its own slice through the same `PATCH /api/users/me`:

```ts
export const updateProfileSchema = z.object({ …all profile fields… }).partial();
```

`.partial()` makes every key optional — send `{ city }` or `{ skillsOffered }` alone
and only that slice changes. The integration test proves step 2 doesn't clobber
step 1. Because Zod objects **strip unknown keys**, a hostile
`PATCH { role: 'admin', isPremium: true }` silently loses those keys before the
service ever sees them — there's a test that tries exactly this escalation and
asserts `role` stays `user`.

Why an explicit `POST /me/onboarding` instead of letting the client PATCH
`onboardingCompleted: true`? Because completion is a **server-side judgement**
(city + ≥1 skill each way + availability), not a client claim. The endpoint
re-checks the document and answers 400 with a `missing: [...]` list if the wizard
was bypassed. The client wizard is UX; the server is enforcement.

## Uploads: env-gated storage behind one interface

```
storeAvatar(buffer, mimetype)
   ├── CLOUDINARY_URL set   → Cloudinary (512×512, face-gravity crop), returns https URL
   └── otherwise            → disk under UPLOAD_DIR, served at /uploads, returns /uploads/…
```

Callers can't tell the difference — swapping providers is a config change, which is
exactly what "architect it so Stripe can be added later" looks like for images.

Safety decisions worth remembering:

- **Multer memory storage**, not disk storage: multer never writes anything itself;
  the service decides where bytes go.
- **The client's filename is never used.** Files are named
  `randomBytes(16).hex + extension-derived-from-validated-mimetype`. Path traversal
  (`../../etc/cron.d/x`), double extensions (`cute.jpg.sh`) and unicode tricks all
  die at this line.
- Mimetype allow-list (JPEG/PNG/WebP) + 5MB cap; `MulterError` is translated into a
  clean 400 envelope by the error middleware.
- The previous avatar is deleted best-effort _after_ the new one is saved — a
  leftover orphan file is better than a broken profile photo.

## Guard chain: the client can't wander

```
RequireAuth ──▶ RequireOnboarded ──▶ /app
     │                 │
     ▶ /auth           ▶ /onboarding  (and /onboarding bounces completed users to /app)
```

`onboardingCompleted` rides on the `AuthUser` that login/refresh already return, so
the guard needs zero extra requests. After the final wizard step, the fresh profile
is written into both the TanStack Query cache (`setQueryData`) and the auth store, so
the guard's answer flips before navigation happens. Verified in the browser: a
pre-onboarding account logging in lands in the wizard; finishing lands on `/app`;
revisiting `/onboarding` afterwards bounces straight back.

---

## Data-flow walkthrough: what happens when I click "Finish — take me in"

1. The preferences step fires one mutation that runs two calls in sequence:
   `PATCH /users/me { preferences }`, then `POST /users/me/onboarding`.
2. The PATCH validates against the shared schema, `user.set()`s the slice and saves.
3. The onboarding endpoint reloads the document and checks completeness — city,
   both skill lists, availability. All present → `onboardingCompleted = true`.
4. The response (full `UserProfile`) flows back; the client writes it into the
   `['me']` query cache and the auth store (`syncAuthStore`).
5. `navigate('/app')` — `RequireOnboarded` reads the updated store, the gate is open,
   the dashboard renders the same cached profile without refetching.

---

## Commands run

```bash
pnpm --filter @skillder/server add multer cloudinary
pnpm --filter @skillder/server add -D @types/multer
pnpm test          # 40 green (37 server / 3 client)
```

Browser E2E: legacy account (no profile) → login → auto-bounced to wizard → all five
steps (including validation, duplicate-skill guard, availability toggles) → dashboard
with real data → `/onboarding` revisit bounces to `/app`. Console clean.

---

## Pitfalls hit or avoided

1. **Two sources of truth for the taxonomy.** The client's category list predated the
   API's — first real chance for drift. Moved to shared before writing the server
   enum, not after a bug forced it.
2. **Trusting the client's "I'm done" flag.** `onboardingCompleted` is not writable
   via PATCH (the schema doesn't know it) — only the completeness-checking endpoint
   can set it.
3. **Mass-assignment via PATCH.** Without schema stripping, `{ role: 'admin' }` in a
   profile update would be a one-request privilege escalation. Tested, not assumed.
4. **Multer 1.x** has known CVEs — 2.x from day one (flagged back in the plan phase).
5. **Legacy documents and new fields.** Yesterday's test account had no
   `onboardingCompleted` in MongoDB; Mongoose applies schema defaults on read, so the
   guard treated it as `false` and routed it into the wizard — exactly right, and a
   free migration story.
6. **Sequential mutations in one click.** Save-then-complete must be one user action
   but two requests, in order — done inside a single `mutationFn`, not two chained
   `onSuccess` callbacks (which would strand the user on a half-finished state if the
   second call failed silently).

---

## Interview-style questions

**Q1. Why does the server re-validate completeness when the client wizard already
enforces it?**
The wizard is just JavaScript in someone else's browser — anyone with curl can call
the API directly. Client checks exist for UX (instant feedback); server checks exist
for integrity. Anything that must be true about the data has to be enforced where the
data lives.

**Q2. How do you stop a user renaming a field in the PATCH body to escalate
privileges?**
Zod object schemas strip unknown keys during parsing, and the validate middleware
replaces `req.body` with the parsed result — so `role`, `isPremium`, or
`onboardingCompleted` in the payload simply cease to exist before the controller
runs. Defense is structural, not a per-field blocklist.

**Q3. Why store uploads under server-generated names?**
User filenames are attacker-controlled input. They can contain path separators
(escaping the upload directory), misleading double extensions, or characters that
break other tooling. A random hex name plus an extension derived from the validated
mimetype leaves nothing attacker-controlled in the filesystem path.

**Q4. Why is the avatar deleted after the new upload, and why only best-effort?**
Order: if deletion ran first and the upload then failed, the user would lose their
existing photo — the failure mode of "delete after" is only a harmless orphan file.
Best-effort because a cleanup hiccup (file already gone, Cloudinary timeout) should
never turn a successful photo change into a 500.

**Q5. What happens to accounts created before a schema field existed?**
MongoDB documents don't change when the schema does; Mongoose fills missing paths
with schema defaults at read time. Our pre-onboarding account read as
`onboardingCompleted: false` and was routed through the wizard — the default doubled
as a zero-cost backfill migration. For defaults that must be _persisted_, you'd run a
migration script instead.
