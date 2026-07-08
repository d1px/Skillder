import type { DiscoverProfile } from './swipe.js';

/**
 * Premium subscription contract. Payment is mocked for now but the shapes are
 * provider-agnostic, so a real Stripe subscription slots in without the client
 * changing.
 */

export const PREMIUM_MONTHLY_PRICE = 9;

export const PREMIUM_FEATURES = [
  'Unlimited swipes every day',
  'See everyone who liked you',
  'Boosted visibility in Discover',
] as const;

/**
 * `none` — never subscribed. `active` — paying, premium features on.
 * `canceled` — was premium, downgraded (kept distinct from `none` so the UI
 * can say "your premium ended" rather than "you never had it").
 */
export const SUBSCRIPTION_STATUSES = ['none', 'active', 'canceled'] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

export interface SubscriptionDto {
  isPremium: boolean;
  status: SubscriptionStatus;
  /** Which payment provider backs this subscription ('mock', 'stripe', …). */
  provider: string | null;
  /** When the current paid period ends (ISO), null when not subscribed. */
  currentPeriodEnd: string | null;
}

/**
 * "See who liked you". `profiles` is populated only for premium accounts;
 * free accounts still get the `count` (the teaser that sells the upgrade).
 */
export interface LikesResponse {
  count: number;
  profiles: DiscoverProfile[];
}
