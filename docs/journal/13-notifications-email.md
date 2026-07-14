# 13 — Notifications & email: the durable layer

> **Phase goal:** stop losing moments. Sockets deliver events to whoever is
> online _right now_; this phase adds the durable record behind a header bell —
> matches, offline messages, session changes, reviews — plus transactional
> email behind the same env-gated seam as uploads and payments. Mailpit has sat
> in the docker stack since phase 0 with a comment promising mail; the promise
> is now kept.

---

## What was built

- **Server**: a `Notification` model (TTL-expired after 30 days); a
  `notify()` service that persists **then** pushes over the socket; producers
  wired into swipes (match), messages (offline partners only), sessions
  (propose + every transition) and reviews; `GET /api/notifications` +
  `POST /api/notifications/read`; an email service (nodemailer) sending a
  welcome email on register and a match email on mutual like.
- **Client**: a header bell with a live unread badge, a dropdown feed (type
  icons, relative time, unread highlighting), mark-all-read on open, and
  click-through navigation; the realtime layer feeds `notification:new`
  straight into the query cache.
- **Tests**: 8 new (113 total: 110 server + 3 client) — feed auth, match/
  session/review producers, offline-vs-online message gating, mark-read, and
  the email contents via nodemailer's jsonTransport.

---

## Two delivery layers, one write

The app already had a realtime layer — so why a second system? Because sockets
are _transport_, not _storage_. `match:new` fires once; if you're offline, it
fired into the void. The notification service makes persistence the primary
act and the socket push a bonus:

```ts
export const notify = async (userId, input) => {
  try {
    const doc = await Notification.create({ user, ...input });
    emitToUser(userId.toString(), 'notification:new', toDto(doc));
  } catch (err) {
    logger.warn({ err }, 'Failed to create notification'); // never throws
  }
};
```

Two properties matter. **Persist first, emit second** — an open tab updates
live, a closed one finds the same row in the feed later; both views come from
one write. And **never throw** — a notification is a side-effect of a match or
a message, and a side-effect must never fail its cause. The swipe that created
the match succeeded; a hiccup writing the bell entry is a warning, not a 500.

## Who gets notified: the actor/affected rule

Every producer follows one principle: **the actor sees the result; the
affected party gets the record.** When Diego's swipe completes a match, Diego
sees the "It's a Match!" modal in his response — Maya, who liked first and may
be anywhere, gets the notification (and the email). The test pins both sides:
Maya's feed has the match, Diego's is empty.

Messages add a second filter: **online partners are already watching**. A bell
entry for a message you're reading in an open thread is noise, so the producer
checks presence:

```ts
if (!isOnline(partnerId.toString())) {
  await notify(partnerId, { type: 'message', title: `New message from ${sender.name}`, … });
}
```

This reuses the phase-6 presence registry — and made an interesting test
possible: REST tests have no sockets, so everyone is "offline" and the
notification fires; calling `addConnection(diego.id)` simulates him online and
asserts the second message adds **nothing**. Sessions and reviews notify
unconditionally — a proposal or a review is significant whether or not you're
online, and it's one event per action, not one per keystroke.

## Email joins the env-gated seam family

Uploads: Cloudinary or disk. Payments: Stripe or mock. Email completes the
pattern — `SMTP_URL` set means real sending (Mailpit locally via docker, a
provider in prod); unset means nodemailer's **jsonTransport**, which runs the
identical send path but serialises the message instead of touching a network:

```ts
const transport = env.SMTP_URL
  ? nodemailer.createTransport(env.SMTP_URL)
  : nodemailer.createTransport({ jsonTransport: true });
```

jsonTransport turned out to be the star of the tests: `sendWelcomeEmail`
returns the serialised message, so the suite asserts the recipient, subject
and body of real rendered emails with zero SMTP anywhere. Every send is
fire-and-forget at its call site (`void send().catch(log)`) — a mail outage
must never fail a signup or a swipe.

## The bell: one cache, three writers

The client feed lives in a single query cache entry, written by three hands:

1. **The fetch** — `GET /api/notifications` on mount.
2. **The socket** — `notification:new` prepends and bumps `unread`, so the
   badge moves while you watch (verified live: 1 → 2 with no reload).
3. **Opening the bell** — mark-all-read fires optimistically: the cache flips
   to `unread: 0` instantly, the POST catches the server up.

Same event-into-cache discipline as chat and sessions — the socket never
triggers refetches, it _is_ the data.

---

## Data-flow walkthrough (verified in the browser)

1. Log in as the free demo user → the bell shows **1**: the seed mirrors its
   unread message as an unread notification (plus a read review beneath).
2. Diego (via API) proposes a session → `notify()` persists and pushes;
   the badge flips to **2** live, no refresh.
3. Open the bell: "New session proposal · now", "New message from Diego · 8h",
   "You received a review · 3d" — unread rows highlighted, then mark-all-read
   clears the badge (confirmed server-side: `unread: 0`).
4. Click the message notification → lands on `/messages/:matchId`, the exact
   conversation. Console clean throughout.

---

## Commands run

```bash
pnpm --filter @skillder/server add nodemailer   # + @types/nodemailer
pnpm typecheck && pnpm lint && pnpm format      # green
pnpm test          # 113 green (8 new: 5 notifications + 3 email)
pnpm build && pnpm seed
```

---

## Pitfalls hit or avoided

1. **Notifications that can fail their cause.** `notify()` swallows and logs;
   emails are `void …().catch(log)`. A bell or mail failure must never 500 a
   swipe, message, or signup.
2. **A bell entry per chat message.** Unfiltered, active chats would bury real
   events. Presence-gating message notifications keeps the feed meaningful;
   the documented next step at scale is coalescing ("3 new messages from…").
3. **Notifying the actor.** "You matched!" as a notification for the person
   who just watched the match modal is noise. Actor sees the result; the
   affected party gets the record.
4. **An inbox that grows forever.** A TTL index expires rows after 30 days —
   the bell is an inbox, not an archive.
5. **Testing email through a real SMTP.** jsonTransport exercises the same
   nodemailer path and returns the message for assertion — no Mailpit needed
   on a Docker-less machine, no network in CI.

---

## Interview-style questions

**Q1. You already push socket events — why persist notifications too?**
Sockets are delivery, not storage: they reach whoever is connected at that
instant. Persisting first gives offline users the same record when they return,
and the socket push becomes an optimisation for open tabs. One write feeds both.

**Q2. Why don't online users get message notifications?**
They're already watching — the thread appends live and the inbox badge counts
unread. A bell entry would duplicate what's on screen. The presence registry
(connection counting from the chat phase) answers "is anyone watching?" for free.

**Q3. How do you test "sends an email" without an SMTP server?**
The transport is env-gated: without `SMTP_URL`, nodemailer's jsonTransport runs
the full send pipeline but returns the serialised message. Tests await the send
and assert recipient/subject/body — same code path production uses, no network.

**Q4. What stops a notification failure from breaking a match?**
`notify()` catches everything and logs a warning; email sends are fire-and-
forget with a `.catch`. Side-effects of an action are never allowed to fail the
action — the same reasoning as best-effort avatar cleanup in the uploads phase.

**Q5. How does the badge update without polling?**
The realtime layer routes `notification:new` into the query cache — prepend the
item, increment `unread`. The bell re-renders from the cache; no refetch, no
interval. Mark-all-read is the mirror image: optimistic cache write, then the
POST reconciles the server.
