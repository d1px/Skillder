import { type ApiEnvelope, type NotificationsResponse } from '@skillder/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

const unwrap = <T>(envelope: ApiEnvelope<T>): T => {
  if (!envelope.success || envelope.data === null) {
    throw new Error(envelope.message);
  }
  return envelope.data;
};

export const NOTIFICATIONS_KEY = ['notifications'] as const;

export const fetchNotifications = async (): Promise<NotificationsResponse> => {
  const res = await api.get<ApiEnvelope<NotificationsResponse>>('/notifications');
  return unwrap(res.data);
};

/** The bell feed. Live pushes land in this cache via the realtime layer. */
export const useNotifications = () =>
  useQuery({
    queryKey: NOTIFICATIONS_KEY,
    queryFn: fetchNotifications,
    staleTime: 30_000,
  });

/** Opening the bell reads everything — optimistic, so the badge clears at once. */
export const useMarkAllRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (): Promise<void> => {
      await api.post('/notifications/read');
    },
    onMutate: () => {
      queryClient.setQueryData<NotificationsResponse>(NOTIFICATIONS_KEY, (old) =>
        old ? { unread: 0, items: old.items.map((n) => ({ ...n, read: true })) } : old,
      );
    },
  });
};
