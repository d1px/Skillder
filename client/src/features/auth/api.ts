import {
  type ApiEnvelope,
  type AuthResponse,
  type LoginInput,
  type RegisterInput,
} from '@skillder/shared';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';

const unwrap = <T>(envelope: ApiEnvelope<T>): T => {
  if (!envelope.success || envelope.data === null) {
    throw new Error(envelope.message);
  }
  return envelope.data;
};

export const loginRequest = async (input: LoginInput): Promise<AuthResponse> => {
  const res = await api.post<ApiEnvelope<AuthResponse>>('/auth/login', input);
  return unwrap(res.data);
};

export const registerRequest = async (input: RegisterInput): Promise<AuthResponse> => {
  const res = await api.post<ApiEnvelope<AuthResponse>>('/auth/register', input);
  return unwrap(res.data);
};

export const logoutRequest = async (): Promise<void> => {
  try {
    await api.post('/auth/logout');
  } finally {
    // Locally logged out even if the network call fails
    useAuthStore.getState().clearSession();
  }
};
