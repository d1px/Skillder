import {
  type AdminListingPage,
  type AdminReportPage,
  type AdminStats,
  type AdminUserPage,
  type AdminUserRow,
  type ApiEnvelope,
  type ReportStatus,
} from '@skillder/shared';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

const unwrap = <T>(envelope: ApiEnvelope<T>): T => {
  if (!envelope.success || envelope.data === null) {
    throw new Error(envelope.message);
  }
  return envelope.data;
};

export const ADMIN_KEY = ['admin'] as const;

export const useAdminStats = () =>
  useQuery({
    queryKey: [...ADMIN_KEY, 'stats'],
    queryFn: async () => unwrap((await api.get<ApiEnvelope<AdminStats>>('/admin/stats')).data),
  });

export const useAdminUsers = (q: string, page: number) =>
  useQuery({
    queryKey: [...ADMIN_KEY, 'users', q, page],
    queryFn: async () =>
      unwrap(
        (
          await api.get<ApiEnvelope<AdminUserPage>>('/admin/users', {
            params: { q: q || undefined, page },
          })
        ).data,
      ),
    placeholderData: keepPreviousData,
  });

export const useAdminListings = (page: number) =>
  useQuery({
    queryKey: [...ADMIN_KEY, 'listings', page],
    queryFn: async () =>
      unwrap(
        (await api.get<ApiEnvelope<AdminListingPage>>('/admin/listings', { params: { page } }))
          .data,
      ),
    placeholderData: keepPreviousData,
  });

export const useSuspendUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { id: string; suspended: boolean }): Promise<AdminUserRow> =>
      unwrap(
        (
          await api.patch<ApiEnvelope<AdminUserRow>>(`/admin/users/${vars.id}/suspend`, {
            suspended: vars.suspended,
          })
        ).data,
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_KEY });
    },
  });
};

export const useRemoveListing = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      await api.delete(`/admin/listings/${id}`);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_KEY });
    },
  });
};

export const useAdminReports = (status: ReportStatus | 'all', page: number) =>
  useQuery({
    queryKey: [...ADMIN_KEY, 'reports', status, page],
    queryFn: async () =>
      unwrap(
        (
          await api.get<ApiEnvelope<AdminReportPage>>('/admin/reports', {
            params: { status: status === 'all' ? undefined : status, page },
          })
        ).data,
      ),
    placeholderData: keepPreviousData,
  });

export const useResolveReport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { id: string; status: 'resolved' | 'dismissed' }): Promise<void> => {
      await api.patch(`/admin/reports/${vars.id}`, { status: vars.status });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_KEY });
    },
  });
};

/** Force one theme on every user, or null to hand the choice back. */
export const useSetForcedTheme = () =>
  useMutation({
    mutationFn: async (forcedTheme: 'light' | 'dark' | null): Promise<void> => {
      await api.patch('/admin/theme', { forcedTheme });
    },
  });
