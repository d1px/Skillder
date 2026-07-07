# 07 — Real-time chat and notifications

> **Phase goal:** matched users can message each other in real time. JWT-authenticated
> Socket.io, 1:1 conversations with history and unread counts, typing indicators,
> online presence, read receipts, and live "It's a Match!" notifications pushed to
> whoever's online.

---

## What was built

- **Server**: a `Message` model, a message service (send / history / conversations /
  read) with match-membership authz, REST endpoints, and a JWT-authenticated Socket.io
  server with presence tracking, conversation rooms, and typing relay. A tiny
  `registry` decouples business logic from the socket layer.
- **Client**: one shared socket with token-aware reconnection, a `useRealtime` hook
  that funnels every server event into the query cache/stores, and a two-pane
  messenger (conversation list + thread) with bubbles, typing dots, presence dots,
  read receipts, and unread badges. The match modal now fires globally over the wire.
- **Tests**: 7 REST message tests + 4 socket tests (real client↔server delivery),
  bringing the server suite to 81.

---

## Two transports, one service

Chat has two front doors: REST (send a message, load history) and the socket (receive
messages, typing, presence). Both go through the **same message service** — the socket
never persists anything itself. When a message is sent (over REST), the service writes
it once and then emits `message:new` to both participants' socket rooms:

```
POST /api/matches/:id/messages
   requireMatchMember   ← fresh DB check: are you in this match?
   Message.create
   emitToUser(partner, 'message:new', dto)
   emitToUser(sender,  'message:new', dto)   ← the sender's other tabs too
```

Emitting to the **sender** as well means every open client — the sender's phone and
laptop, the recipient's tab — converges on the same state from one source of truth. The
client's send mutation doesn't optimistically append; it waits for the socket echo and
appends there (deduped by id). One code path renders every message, whether you sent it
or received it.

## Authorization is a fresh read, every time

The single most important rule: **you can only touch a conversation you're a member
of.** `requireMatchMember(matchId, userId)` loads the Match and checks the user is
`userA` or `userB` — on every send, every history read, every mark-read, and every
socket room join. There's no trust of a client-supplied "I'm allowed" flag. A test
registers a third user (Eve) and confirms she gets 403 trying to read or post into
someone else's match.

## The socket, authenticated

Socket.io connections start with a **handshake**, and that's where auth happens:

```ts
io.use((socket, next) => {
  const { token } = socket.handshake.auth;
  const payload = verifyAccessToken(token); // throws → connection refused
  socket.data.userId = payload.sub;
  next();
});
```

No valid access token, no socket — same JWT the REST API trusts, verified once at
connect. On connect the socket joins a private `user:<id>` room (so services can push
to "this person, wherever they are") and, for typing, `conversation:<matchId>` rooms
joined on demand (and only if you're in the match).

**Token expiry on a long-lived socket:** the access token lives 15 minutes; a socket
can live longer. Auth only runs at the handshake, so an established socket keeps
working. The catch is _reconnection_ — a network blip drops the socket, and the
reconnect must present a fresh token. The client's `auth` callback reads the current
in-memory token on every attempt, and a token-flavoured `connect_error` triggers the
same silent refresh the axios layer uses. It's the phase-2 refresh contract, applied to
the socket.

## Presence and the emitter registry

Business logic shouldn't import socket.io. So a `registry` module holds the io instance
and an in-memory `userId → connection count` map:

- `emitToUser(userId, event, payload)` — services call this; they never see rooms.
- `addConnection` / `removeConnection` return whether the user just went _online_ or
  _offline_ (count crossed 0), so presence broadcasts fire once per transition, not per
  tab. When you come online, every one of your matched partners gets a `presence:update`.

Presence is per-process — fine for one node. The documented scaling path is the
socket.io Redis adapter; `emitToUser` stays identical.

## Data-flow walkthrough: sending "Hi Léa"

1. I type — the composer emits `typing:start` to the conversation room; Léa's open
   thread shows animated dots. A 1.5s idle timer emits `typing:stop`.
2. I hit send → `POST /api/matches/:id/messages`.
3. The service checks membership, persists the message, emits `message:new` to Léa's
   `user:` room and mine.
4. My `useRealtime` hook receives the echo, appends it to the `['messages', matchId]`
   cache (deduped), and invalidates `['conversations']` (updates the inbox preview +
   unread badge).
5. Léa's client receives the same event; if her thread is open it appends, otherwise
   her unread badge ticks up.
6. When Léa opens/reads it, her client POSTs `/read`; the server flips `readAt` and
   emits `message:read` to me — my bubble's single ✓ becomes ✓✓.

Verified in the browser: sent a message, watched it appear via the socket echo with a
single ✓ (Léa offline = unread), inbox preview and unread badge updated, console clean.

---

## Commands run

```bash
pnpm --filter @skillder/server add socket.io
pnpm --filter @skillder/server add -D socket.io-client   # for tests
pnpm --filter @skillder/client add socket.io-client
pnpm test          # 84 green (81 server / 3 client)
```

The socket tests spin up a real HTTP server, attach the io, connect real
`socket.io-client` sockets with JWTs, and assert live delivery of both `message:new`
and `match:new`.

---

## Pitfalls hit or avoided

1. **Emitting only to the recipient.** If the sender doesn't also receive `message:new`,
   their own message won't appear until a refetch (or you bolt on optimistic append and
   risk duplicates). Emitting to both + dedupe-by-id gives one clean render path.
2. **Trusting the socket for authz.** A socket carries a userId, but "which
   conversations can this socket read" must still be a DB check per operation — a
   compromised or buggy client could ask to join any room. `usersAreMatched` gates room
   joins; the REST service gates messages.
3. **Presence flapping across tabs.** Counting connections (not a boolean) means opening
   a second tab doesn't re-broadcast "online", and closing one tab doesn't falsely mark
   you offline. Only the 0↔1 transition emits.
4. **Stale HMR cache looked like a bug.** During the build I briefly had `<Link>` in the
   matches page before adding its import; HMR served that broken module and the browser
   cached it at a fixed timestamp. The console kept screaming `Link is not defined` from
   a page I wasn't even on. Typecheck/build were green and fresh navigation worked —
   restarting the dev server cleared it. Lesson: when the error's file timestamp is
   frozen and the source is provably correct, suspect the cache, not the code.
5. **Socket token expiry.** Auth at handshake only — an established socket outlives its
   token, and reconnection is the moment that needs a fresh one. Handled in the `auth`
   callback + refresh-on-`connect_error`.

---

## Interview-style questions

**Q1. How is the Socket.io connection authenticated, and why at the handshake?**
The client puts the access token in `socket.handshake.auth`; a server-side `io.use`
middleware verifies it and attaches the userId before the connection is accepted. At
the handshake because that's the one gate every connection passes through — reject there
and no events are ever processed for an unauthenticated socket.

**Q2. A user has the app open on two devices. How do messages and presence behave?**
Both sockets join the same `user:<id>` room, so a `message:new` emit reaches both
devices — they stay in sync. Presence counts connections: opening the second device
doesn't re-fire "online", and closing one leaves them online until the last socket
disconnects. Only the 0↔1 transition broadcasts.

**Q3. Why route sends through REST when this is "real-time"?**
Persistence and delivery are separate concerns. REST gives a reliable, testable write
with a clear response and error handling; the socket is the _delivery_ mechanism the
service triggers after the write commits. If the socket is momentarily down, the message
is still safely stored and shows up on reconnect/refetch. Send-over-socket-only would
couple durability to connection state.

**Q4. How do you stop someone reading a conversation they're not in?**
`requireMatchMember` re-reads the Match from the database and verifies the requester is
one of its two users — on every message read, send, mark-read, and socket room join.
Authorization is never inferred from the socket's identity alone or a client claim; it's
a fresh check against the source of truth.

**Q5. The access token expires in 15 minutes but sockets live longer. Problem?**
Not for an established connection — auth runs once at the handshake. The only vulnerable
moment is reconnection after a drop, where a stale token would be rejected. The client's
`auth` callback always reads the current token, and a token-related `connect_error`
triggers a refresh then reconnect — so a reconnect after expiry silently gets a new
token, exactly like the HTTP layer.
