import { type SubscriptionDto } from '@skillder/shared';
import { User, type UserDocument } from '../models/user.model.js';
import { ApiError } from '../utils/api-error.js';
import { paymentProvider } from './payment/provider.js';

/**
 * Premium billing. The rest of the app only reads `user.isPremium`; this service
 * is the one place that flips it, keeping it in lockstep with the `subscription`
 * subdoc and the payment provider. Payment itself lives behind the provider
 * interface, so the Stripe swap never reaches here.
 */

export const toSubscriptionDto = (user: UserDocument): SubscriptionDto => ({
  isPremium: user.isPremium,
  status: user.subscription.status,
  provider: user.subscription.provider,
  currentPeriodEnd: user.subscription.currentPeriodEnd
    ? user.subscription.currentPeriodEnd.toISOString()
    : null,
});

const loadUser = async (userId: string): Promise<UserDocument> => {
  const user = await User.findById(userId);
  if (!user) throw ApiError.unauthorized('Account no longer exists');
  return user;
};

export const getSubscription = async (userId: string): Promise<SubscriptionDto> =>
  toSubscriptionDto(await loadUser(userId));

/** Start premium. Already-active is a no-op (idempotent), returning current state. */
export const subscribe = async (userId: string): Promise<SubscriptionDto> => {
  const user = await loadUser(userId);
  if (user.isPremium) return toSubscriptionDto(user);

  const result = await paymentProvider.createSubscription({ userId, email: user.email });

  user.isPremium = true;
  user.subscription = {
    status: 'active',
    provider: result.provider,
    currentPeriodEnd: result.currentPeriodEnd,
  };
  await user.save();

  return toSubscriptionDto(user);
};

/** Downgrade to free. Not-subscribed is a 400 — there is nothing to cancel. */
export const cancel = async (userId: string): Promise<SubscriptionDto> => {
  const user = await loadUser(userId);
  if (!user.isPremium) throw ApiError.badRequest('You do not have an active subscription');

  await paymentProvider.cancelSubscription({ userId });

  user.isPremium = false;
  user.subscription.status = 'canceled';
  user.subscription.provider = null;
  user.subscription.currentPeriodEnd = null;
  await user.save();

  return toSubscriptionDto(user);
};
