# 09 — Premium, billing and "who liked you"

> **Phase goal:** turn premium from a seed flag into a real product. A mock
> subscription flow (behind a Stripe-ready payment interface) upgrades and
> downgrades an account, unlocks the headline "see who liked you" screen, and
> the whole shell reacts to the plan change the instant it happens — no refresh.

---

## What was built

- **Server**: a `PaymentProvider` interface with a `MockPaymentProvider` behind an
  env-gated factory; a `subscription` subdoc on the user; a billing service
  (`subscribe`/`cancel`/`getSubscription`) that is the single place `isPremium`
  flips; `/api/billing/{status,subscribe,cancel}`; and `likesReceived` — the
  premium-gated "who liked you" query.
- **Client**: a `/app/premium` upgrade screen (price, features, subscribe/cancel,
  live status), a `/app/likes` screen (premium grid with like-back, free locked
  teaser), a "who liked you" banner on Discover, a `Likes` nav entry, and a
  premium CTA on the profile.
- **Tests**: 3 new (94 total: 91 server + 3 client) covering the subscribe →
  premium → cancel lifecycle, idempotency, and the free-vs-premium likes gating.

---

## Payment behind an interface — before there's a payment

Two of the three premium perks already existed from phase 5: unlimited swipes
(the daily-limit check skips premium) and the visibility boost (`PREMIUM_BOOST`
in the discover ranking). What was missing was a way to _become_ premium. The
temptation is to write `user.isPremium = true` in a route handler and move on.
Instead, payment goes behind an interface:

```ts
export interface PaymentProvider {
  readonly name: string;
  createSubscription(input: { userId: string; email: string }): Promise<SubscriptionResult>;
  cancelSubscription(input: { userId: string }): Promise<void>;
}
```

`MockPaymentProvider` implements it by activating instantly (period end = now +
30 days). A `StripePaymentProvider` would create a Checkout Session and confirm
via webhook — but the billing service never sees that difference, because both
return the same `SubscriptionResult`. Selection is env-gated exactly like the
upload service's Cloudinary-or-disk split:

```ts
const buildProvider = (): PaymentProvider => {
  if (env.STRIPE_SECRET_KEY) logger.warn('… Stripe provider not wired yet — using mock');
  return new MockPaymentProvider();
};
export const paymentProvider: PaymentProvider = buildProvider();
```

This is the same lesson as uploads: the _seam_ is the deliverable. The mock is
honest (`provider: 'mock'`, and the UI says "payments are simulated"), the whole
flow is demoable and testable with no payment account, and going live is a
one-file change that never touches routes, controllers, or the client.

## One flag the whole app reads, one subdoc behind it

`isPremium` has been a boolean on the user since phase 2, and half the app reads
it — the swipe limit, the discover boost, the likes gate, the profile badge.
This phase adds billing _detail_ (status, provider, period end) without
disturbing any of that: a `subscription` subdoc holds the detail, and the
billing service keeps the two in lockstep.

```ts
user.isPremium = true;
user.subscription = {
  status: 'active',
  provider: result.provider,
  currentPeriodEnd: result.currentPeriodEnd,
};
```

Premium is deliberately **not** a role (the shared `USER_ROLES` comment has said
so since day one): roles gate _authorization_, and upgrading a plan should never
touch authz. Keeping `isPremium` as the single read-flag means every existing
consumer keeps working untouched; the subdoc is purely additive. Cancelling
flips the flag back and marks the status `canceled` — kept distinct from `none`
so the UI can say "your Premium has ended" rather than "you never subscribed".

`subscribe` is idempotent (already-premium is a no-op that returns current
state); `cancel` on a free account is a `400` — there's nothing to cancel.

## "See who liked you": the count is free, the faces aren't

The headline feature is a classic conversion lever: everyone sees _how many_
people liked them; only premium sees _who_.

```ts
const likers = await User.find({ _id: { $in: pendingIds }, onboardingCompleted: true });
const count = likers.length;
if (!me.isPremium) return { count, profiles: [] };
```

Two design points hide in those three lines:

1. **"Pending" likes, not all likes.** A liker only counts if I haven't swiped
   back on them yet — otherwise it's already a match (or a pass), not an
   actionable "waiting for you". So the set is "people who liked me" _minus_
   "people I've swiped on".
2. **Count from the same set the list is drawn from.** The free count and the
   premium list both come from the onboarded-liker query, so a free user who
   sees "3" and then upgrades sees exactly 3 faces — the teaser never lies.

The free plan gets `profiles: []` from the server, not a blurred payload the
client _could_ un-blur. The lock is server-side; the blur on the client is just
decoration over data that was never sent.

## The plan change has to be felt immediately

When you subscribe, the swipe counter should flip to "Unlimited", the likes
screen should reveal faces, and the profile badge should read "Premium" — all
without a reload. The access token doesn't carry `isPremium` (it's read fresh
from the DB on every request, so the _server_ is correct instantly), but the
client keeps an in-memory `AuthUser` for the shell. So the billing mutation
syncs it and invalidates everything that reads the plan:

```ts
onSuccess: (subscription) => {
  syncPremiumFlag(subscription.isPremium);              // shell badge + swipe counter
  queryClient.setQueryData(SUBSCRIPTION_QUERY_KEY, subscription);
  void queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
  void queryClient.invalidateQueries({ queryKey: LIKES_QUERY_KEY });    // faces appear
  void queryClient.invalidateQueries({ queryKey: DISCOVER_QUERY_KEY }); // unlimited
},
```

This is the same "one write, fan the change out to every view" pattern the chat
and session phases used with sockets — here the trigger is a mutation success
rather than a socket event, but the discipline is identical.

---

## Data-flow walkthrough: free → premium → back

1. The free demo user opens **Discover** — "10 swipes left today", and a banner:
   "1 person likes you".
2. **Likes you** shows the locked teaser: the real count, blurred faces, "Unlock
   with Premium". The server sent `profiles: []`; there's nothing to reveal.
3. **Go Premium** → the upgrade screen. Subscribe. `POST /billing/subscribe`
   runs the mock checkout, flips `isPremium`, writes the subscription, returns
   the DTO. The card now reads "You're on Premium · renews August 7, 2026".
4. Back on **Likes you**, the invalidated query refetches — now `profiles`
   carries the liker. **Like back** posts a swipe; since they already liked me,
   it's an instant **match** and the "It's a Match!" modal fires (reusing the
   discover modal). The card leaves the list; the count drops to 0.
5. **Discover**'s counter now reads "Unlimited swipes"; the profile badge reads
   "Premium". No refresh anywhere.
6. **Cancel** → back to free, and the card notes "Your Premium has ended.
   Resubscribe anytime." — verified end to end in the browser, console clean.

---

## Commands run

```bash
pnpm typecheck && pnpm lint && pnpm format   # all green
pnpm test          # 94 green (91 server + 3 client)
pnpm build         # server bundle + client build
pnpm seed          # premium seed accounts now carry an active subscription
```

Browser E2E drove the whole loop on the free demo account (a seeded incoming
like), through subscribe, like-back-to-match, and cancel.

---

## Pitfalls hit or avoided

1. **An `async` method with nothing to await.** The mock provider's methods
   satisfy a `Promise`-returning interface but do no I/O, so `async` earns a
   `require-await` lint error. Dropping `async` and returning `Promise.resolve(…)`
   keeps the interface contract while being honest that the mock is synchronous —
   a real provider would actually await the network.
2. **A blurred-but-present payload.** Sending the liker profiles and hiding them
   with CSS would mean the data is one dev-tools tab away. The gate is
   server-side: free accounts get `profiles: []`, full stop.
3. **A teaser count that doesn't match the reveal.** If the count came from raw
   swipes but the list filtered to onboarded users, upgrading could show fewer
   faces than the count promised. Both derive from the same query.
4. **Premium as a role.** Rolling premium into `USER_ROLES` would tangle billing
   into authorization forever. It stays a flag; the subdoc holds the detail.
5. **A stale shell after upgrade.** Because the access token doesn't carry
   `isPremium`, the server is right immediately but the cached client identity
   isn't — until the mutation syncs the auth store and invalidates the plan-aware
   queries. Miss that and the counter keeps saying "10 left" until reload.

---

## Interview-style questions

**Q1. Why build a payment _interface_ when the implementation is a mock?**
Because the seam is the real deliverable. The billing service depends on
`PaymentProvider`, not on Stripe or the mock, so the whole premium flow is
demoable and testable today, and swapping in a real Stripe provider is a
one-file change that never reaches the routes, controllers, or client. It's the
same env-gated pattern the uploads use for Cloudinary-vs-disk.

**Q2. Why keep both `isPremium` and a `subscription` subdoc?**
`isPremium` is the single boolean the rest of the app already reads — swipe
limit, discover boost, likes gate, badge. Rewiring all of that to inspect a
status enum would be churn for no benefit. The subdoc adds billing _detail_
(provider, period end, canceled-vs-never) additively, and the billing service is
the one place that keeps them in sync.

**Q3. How does the free "see who liked you" teaser avoid leaking the data?**
The server returns `profiles: []` for free accounts — only the `count` crosses
the wire. The client's blurred avatars are decoration over data that was never
sent, so there's nothing to un-blur in dev tools.

**Q4. Why is premium not just another role?**
Roles gate authorization; a plan gates features. Coupling them means every
upgrade/downgrade risks touching who-can-do-what. Keeping premium a subscription
flag means billing and authz never intersect.

**Q5. After subscribing, how does the UI update without a reload?**
The server reads `isPremium` fresh from the DB per request, so it's correct at
once. The client caches an in-memory identity for the shell, so the subscribe
mutation syncs that flag and invalidates the plan-aware queries (me, likes,
discover). The counter flips to "Unlimited", the faces appear, and the badge
updates — the same fan-out-on-write discipline chat and sessions use for sockets.
