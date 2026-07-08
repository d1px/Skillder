import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';

/**
 * Payment is behind a provider interface, exactly like uploads are behind
 * Cloudinary/disk. The billing service only ever talks to this abstraction, so
 * swapping the mock for real Stripe is a one-file change with zero churn in the
 * routes, controllers, or client.
 */

/** What a provider hands back once a subscription is live. */
export interface SubscriptionResult {
  /** Provider identifier persisted on the user ('mock', 'stripe', …). */
  provider: string;
  /** End of the paid period — the billing service caches this on the user. */
  currentPeriodEnd: Date;
}

export interface PaymentProvider {
  readonly name: string;
  /**
   * Start and confirm a subscription for a user. The mock activates instantly;
   * a real Stripe provider would create a Checkout Session and only mark the
   * subscription active once its webhook fires. Either way the caller receives
   * the same shape.
   */
  createSubscription(input: { userId: string; email: string }): Promise<SubscriptionResult>;
  /** Cancel an active subscription. Idempotent — cancelling twice is fine. */
  cancelSubscription(input: { userId: string }): Promise<void>;
}

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * The local/dev provider: no network, no keys, instant activation. It stands in
 * for Stripe end-to-end so the whole premium flow is demoable and testable
 * without a payment account.
 */
export class MockPaymentProvider implements PaymentProvider {
  readonly name = 'mock';

  // No `async`: there's nothing to await in the mock, but the interface returns
  // a Promise so a real provider (Stripe) can do network I/O behind the same shape.
  createSubscription(input: { userId: string; email: string }): Promise<SubscriptionResult> {
    logger.info({ userId: input.userId }, 'Mock checkout — activating premium instantly');
    return Promise.resolve({
      provider: this.name,
      currentPeriodEnd: new Date(Date.now() + THIRTY_DAYS_MS),
    });
  }

  cancelSubscription(input: { userId: string }): Promise<void> {
    logger.info({ userId: input.userId }, 'Mock cancellation — downgrading to free');
    return Promise.resolve();
  }
}

/**
 * Env-gated selection, mirroring the upload service. With STRIPE_SECRET_KEY set
 * we would construct a StripePaymentProvider here; until that lands the mock is
 * the honest default and a set key logs a warning rather than silently pretending.
 */
const buildProvider = (): PaymentProvider => {
  if (env.STRIPE_SECRET_KEY) {
    logger.warn('STRIPE_SECRET_KEY is set but the Stripe provider is not wired yet — using mock');
  }
  return new MockPaymentProvider();
};

export const paymentProvider: PaymentProvider = buildProvider();
