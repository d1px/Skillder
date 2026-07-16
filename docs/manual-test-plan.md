# Manual test plan

Black-box, grey-box and usability test cases for Skillder, structured on the
module's testing taxonomy. Run against a seeded local stack (`pnpm seed`,
`pnpm dev`); demo accounts use password `skillder123`. Fill the
**Actual/Pass** columns during execution — the tables are the evidence
artefact for the demo.

## 1. Black-box test cases

### 1.1 Registration & login

| #   | Test case                 | Input                                      | Expected output                                             | Actual | Pass |
| --- | ------------------------- | ------------------------------------------ | ----------------------------------------------------------- | ------ | ---- |
| B1  | Valid registration        | name "Test User", new email, 8+ char pass  | Account created, redirected into onboarding                 |        |      |
| B2  | Duplicate email           | an already-registered email                | Error: account already exists (409); no second account      |        |      |
| B3  | Short password            | password "abc"                             | Inline error "at least 8 characters"; no request sent       |        |      |
| B4  | Invalid email format      | "not-an-email"                             | Inline error "valid email address"; no request sent         |        |      |
| B5  | Empty form submit         | all fields blank                           | Field-level errors on every required field                  |        |      |
| B6  | Wrong password login      | valid email + wrong password               | "Invalid email or password" — same message as unknown email |        |      |
| B7  | Unknown email login       | unregistered email + any password          | Identical message to B6 (no account enumeration)            |        |      |
| B8  | Suspended account login   | account suspended by admin                 | 403 "account has been suspended"                            |        |      |
| B9  | Forgot password (known)   | registered email on /forgot-password       | "Check your inbox" card                                     |        |      |
| B10 | Forgot password (unknown) | unregistered email                         | Identical card to B9                                        |        |      |
| B11 | Reset link reuse          | complete a reset, open the same link again | "Invalid or expired" error                                  |        |      |

### 1.2 Listings, browse, profile

| #   | Test case                | Input                                          | Expected output                                                | Actual | Pass |
| --- | ------------------------ | ---------------------------------------------- | -------------------------------------------------------------- | ------ | ---- |
| B12 | Text search              | "react" in browse search                       | Only listings whose title/blurb/looking mention it (any case)  |        |      |
| B13 | Search, no results       | "zzzzqqq"                                      | Friendly empty state, not an error                             |        |      |
| B14 | Category + format filter | Technology + Online                            | Both filters applied together; "Both"-format listings included |        |      |
| B15 | Min-rating filter        | 4+ stars                                       | No owner below 4.0 in results                                  |        |      |
| B16 | Pagination stability     | page through filtered results                  | Total count constant; no duplicates across pages               |        |      |
| B17 | Deep-link refresh        | F5 on `/listings/:id` and `/browse?category=…` | Page reloads with state intact (URL is the state)              |        |      |
| B18 | Profile edit validation  | clear the city, remove all offered skills      | Blocked with the same messages the API returns                 |        |      |
| B19 | Bio length boundary      | exactly 500 chars, then 501                    | 500 accepted; 501 prevented (counter shows limit)              |        |      |

### 1.3 Matching, chat, premium

| #   | Test case           | Input                                         | Expected output                                                       | Actual | Pass |
| --- | ------------------- | --------------------------------------------- | --------------------------------------------------------------------- | ------ | ---- |
| B20 | Daily swipe limit   | free account swipes 10 then an 11th           | 11th blocked with out-of-swipes state; premium unaffected             |        |      |
| B21 | Mutual like → match | A likes B, B likes A                          | "It's a Match!" for the closer; bell notification for the first liker |        |      |
| B22 | Duplicate swipe     | swipe the same profile twice (via API replay) | 409 "already swiped"                                                  |        |      |
| B23 | Free likes teaser   | free account opens Likes with pending likes   | Count shown, no profiles, upgrade CTA                                 |        |      |
| B24 | Premium unlock      | subscribe, revisit Likes/Discover             | Faces revealed; "Unlimited swipes"; no reload needed                  |        |      |
| B25 | Realtime chat       | two windows, A messages B                     | B sees typing indicator then the message live; read receipts flip     |        |      |

## 2. Grey-box test cases

### 2.1 Pattern testing (the lecture's XSS/injection patterns)

| #   | Pattern                   | Input                                                      | Expected                                                           | Actual | Pass |
| --- | ------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------ | ------ | ---- |
| G1  | Stored XSS attempt        | bio / listing blurb = `<script>alert("test")</script>`     | Rendered as inert text everywhere (React escaping); never executes |        |      |
| G2  | XSS via chat              | send the same payload as a message                         | Displays literally in both windows; no script execution            |        |      |
| G3  | NoSQL operator injection  | login body `{"email": {"$gt": ""}, "password": "x"}`       | 400/401 — Zod rejects non-string; sanitize strips `$` keys         |        |      |
| G4  | Dotted-key injection      | PATCH profile with `{"preferences.format": "Hacked"}`      | Stripped/ignored; profile unchanged                                |        |      |
| G5  | Privilege escalation body | PATCH `/users/me` with `{"role":"admin","isPremium":true}` | 200 but both fields untouched (schema strips unknown keys)         |        |      |
| G6  | Malformed ObjectId        | GET `/api/listings/banana`                                 | Clean 400 "Invalid id", not a 500                                  |        |      |
| G7  | Oversized upload          | 6 MB avatar                                                | 400 with size message; nothing stored                              |        |      |
| G8  | Wrong-type upload         | .txt file as avatar                                        | 400 mimetype rejection                                             |        |      |

### 2.2 State-transition testing — the session (exchange) machine

The server owns the transition table; anything not an edge below returns 400,
and only the non-proposer may accept/decline.

```mermaid
stateDiagram-v2
    [*] --> proposed: propose (either member)
    proposed --> accepted: accept (other party only)
    proposed --> declined: decline (other party only)
    proposed --> cancelled: cancel
    accepted --> completed: complete (either party)
    accepted --> cancelled: cancel
    declined --> [*]
    completed --> [*]
    cancelled --> [*]
```

| #   | From      | Action         | Actor    | Expected                | Actual | Pass |
| --- | --------- | -------------- | -------- | ----------------------- | ------ | ---- |
| S1  | proposed  | accept         | proposer | 403 (can't self-accept) |        |      |
| S2  | proposed  | accept         | partner  | 200 → accepted          |        |      |
| S3  | accepted  | accept (again) | partner  | 400 (not an edge)       |        |      |
| S4  | accepted  | complete       | either   | 200 → completed         |        |      |
| S5  | proposed  | complete       | either   | 400 (skips accept)      |        |      |
| S6  | completed | cancel         | either   | 400 (terminal)          |        |      |
| S7  | declined  | accept         | partner  | 400 (terminal)          |        |      |
| S8  | completed | review         | member   | 201; second review 409  |        |      |
| S9  | proposed  | review         | member   | 400 (not completed)     |        |      |

(Automated twins for S1–S9 live in `server/tests/sessions.test.ts`; the report
queue has the same one-way discipline: open → resolved/dismissed only, tested
in `reports.test.ts`.)

## 3. Usability checklist (lecture criteria)

| Criterion       | Check                                                                           | Pass |
| --------------- | ------------------------------------------------------------------------------- | ---- |
| Ease of use     | A first-time visitor reaches the swipe deck from landing in ≤ 4 clicks          |      |
| Ease of use     | Every app area reachable from the persistent header nav                         |      |
| UI design       | Both themes readable; theme persists across reload without a flash              |      |
| UI design       | Status is always visible: swipe counter, unread badges, bell count              |      |
| Functionality   | Every button gives feedback (pending labels, optimistic updates, error banners) |      |
| Learnability    | Onboarding wizard completable without instructions; errors name the fix         |      |
| Task completion | Unaided: register → onboard → match → chat → schedule → review                  |      |
| Task completion | Unaided: report a listing; admin resolves it                                    |      |

## 4. Regression checklist (run before any demo/release)

1. `pnpm test` — all 143 automated tests green (CI enforces on push).
2. `pnpm seed` → log in as all three demo accounts — each lands correctly
   (free → Discover w/ counter; premium → unlimited + likes; admin → console).
3. Auth spine: register fresh → logout → login → refresh keeps you in after
   15 min token expiry (or restart the client) → suspended account stays out.
4. Money path: subscribe → faces/unlimited → cancel → teaser returns.
5. Realtime: message across two windows + bell increments live.
6. Moderation: file report → resolve as admin → stat drops.
7. Build health: `pnpm build` clean; browser console clean on the main routes.

## 5. Edge cases worth demoing

- Emoji + accents ("José’s crêpes 🥞") in names/bios — stored and rendered.
- Rate limiter: >20 rapid login attempts → 429 with a friendly message.
- 128-char password boundary accepted, 129 rejected.
- Same account in two tabs: actions in one reflect live in the other.
- Kill the API mid-browse: client shows recoverable error states, not blanks.
