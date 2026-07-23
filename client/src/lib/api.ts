import { type ApiEnvelope, type AuthResponse } from '@skillder/shared';
import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { apiUrl, API_ORIGIN } from '@/lib/api-origin';
import { useAuthStore } from '@/stores/auth-store';

/**
 * The one axios instance every feature uses. Cookies ride along for /api/auth.
 * `API_ORIGIN` is empty on the web (same origin) and set to the deployed API in
 * wrapper builds, where relative paths do not resolve.
 */
export const api = axios.create({
  baseURL: `${API_ORIGIN}/api`,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Single-flight refresh: when five queries hit 401 at the same moment (access
 * token just expired), only ONE refresh request goes out, the rest await the
 * same promise. Uses a bare axios call, not `api`, so it can never recurse
 * through these interceptors.
 */
let refreshInFlight: Promise<string | null> | null = null;

export const refreshSession = (): Promise<string | null> => {
  refreshInFlight ??= axios
    .post<ApiEnvelope<AuthResponse>>(apiUrl('/auth/refresh'), null, { withCredentials: true })
    .then((res) => {
      const data = res.data.data;
      if (!data) return null;
      useAuthStore.getState().setSession(data.user, data.accessToken);
      return data.accessToken;
    })
    .catch(() => {
      useAuthStore.getState().clearSession();
      return null;
    })
    .finally(() => {
      refreshInFlight = null;
    });
  return refreshInFlight;
};

/** Endpoints where a 401 is a real answer, not a stale-token symptom. */
const NO_REFRESH_RETRY = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

api.interceptors.response.use(undefined, async (error: AxiosError) => {
  const original = error.config as RetriableConfig | undefined;

  const shouldAttemptRefresh =
    error.response?.status === 401 &&
    original !== undefined &&
    original._retry !== true &&
    !NO_REFRESH_RETRY.some((path) => original.url?.includes(path));

  if (shouldAttemptRefresh) {
    original._retry = true;
    const token = await refreshSession();
    if (token !== null) {
      original.headers.Authorization = `Bearer ${token}`;
      return api(original);
    }
  }

  throw error;
});

/**
 * Session bootstrap, awaited once by the root route loader before anything
 * renders, so protected routes never flicker between guest/authenticated.
 */
let bootstrapped = false;

export const ensureSession = async (): Promise<void> => {
  if (bootstrapped) return;
  bootstrapped = true;
  await refreshSession();
};

/** Normalizes any thrown error into something a form can display. */
export const getApiError = (
  error: unknown,
): { message: string; fields?: Record<string, string[]> } => {
  if (axios.isAxiosError(error)) {
    const envelope = error.response?.data as ApiEnvelope<null> | undefined;
    if (envelope?.message) {
      return {
        message: envelope.message,
        fields: (envelope.error?.details ?? undefined) as Record<string, string[]> | undefined,
      };
    }
    if (error.request !== undefined) {
      return { message: 'Cannot reach the server, check your connection.' };
    }
  }
  return { message: 'Something went wrong. Please try again.' };
};
