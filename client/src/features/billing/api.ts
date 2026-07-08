import { type ApiEnvelope, type SubscriptionDto } from '@skillder/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { DISCOVER_QUERY_KEY } from '@/features/discover/api';
import { LIKES_QUERY_KEY } from '@/features/likes/api';
import { ME_QUERY_KEY } from '@/features/profile/api';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';

const unwrap = <T>(envelope: ApiEnvelope<T>): T => {
  if (!envelope.success || envelope.data === null) {
    throw new Error(envelope.message);
  }
  return envelope.data;
};

export const SUBSCRIPTION_QUERY_KEY = ['subscription'] as const;

export const fetchSubscription = async (): Promise<SubscriptionDto> => {
  const res = await api.get<ApiEnvelope<SubscriptionDto>>('/billing/status');
  return unwrap(res.data);
};

export const useSubscription = () =>
  useQuery({
    queryKey: SUBSCRIPTION_QUERY_KEY,
    queryFn: fetchSubscription,
    staleTime: 30_000,
  });

/** Reflect the new plan in the in-memory session so the shell updates at once. */
const syncPremiumFlag = (isPremium: boolean): void => {
  const { user, updateUser } = useAuthStore.getState();
  if (user && user.isPremium !== isPremium) updateUser({ ...user, isPremium });
};

/**
 * Subscribe/cancel both touch the plan, which changes the swipe budget, the
 * likes visibility, and the profile badge — so on success we sync the auth flag
 * and invalidate every view that reads it.
 */
const useBillingMutation = (path: '/billing/subscribe' | '/billing/cancel') => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (): Promise<SubscriptionDto> => {
      const res = await api.post<ApiEnvelope<SubscriptionDto>>(path);
      return unwrap(res.data);
    },
    onSuccess: (subscription) => {
      syncPremiumFlag(subscription.isPremium);
      queryClient.setQueryData(SUBSCRIPTION_QUERY_KEY, subscription);
      void queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: LIKES_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: DISCOVER_QUERY_KEY });
    },
  });
};

export const useSubscribe = () => useBillingMutation('/billing/subscribe');
export const useCancelSubscription = () => useBillingMutation('/billing/cancel');
