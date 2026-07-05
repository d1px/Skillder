import { type ApiEnvelope, type UpdateProfileInput, type UserProfile } from '@skillder/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';

const unwrap = <T>(envelope: ApiEnvelope<T>): T => {
  if (!envelope.success || envelope.data === null) {
    throw new Error(envelope.message);
  }
  return envelope.data;
};

/** Profile responses are AuthUser supersets — keep the session store in sync. */
const syncAuthStore = (profile: UserProfile): UserProfile => {
  useAuthStore.getState().updateUser(profile);
  return profile;
};

export const fetchMe = async (): Promise<UserProfile> => {
  const res = await api.get<ApiEnvelope<UserProfile>>('/users/me');
  return unwrap(res.data);
};

export const updateProfile = async (input: UpdateProfileInput): Promise<UserProfile> => {
  const res = await api.patch<ApiEnvelope<UserProfile>>('/users/me', input);
  return syncAuthStore(unwrap(res.data));
};

export const uploadAvatar = async (file: File): Promise<UserProfile> => {
  const form = new FormData();
  form.append('avatar', file);
  const res = await api.post<ApiEnvelope<UserProfile>>('/users/me/avatar', form);
  return syncAuthStore(unwrap(res.data));
};

export const completeOnboarding = async (): Promise<UserProfile> => {
  const res = await api.post<ApiEnvelope<UserProfile>>('/users/me/onboarding');
  return syncAuthStore(unwrap(res.data));
};

export const ME_QUERY_KEY = ['me'] as const;

export const useMe = () =>
  useQuery({
    queryKey: ME_QUERY_KEY,
    queryFn: fetchMe,
    staleTime: 60_000,
  });
