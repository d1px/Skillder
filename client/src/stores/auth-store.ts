import { type AuthUser } from '@skillder/shared';
import { create } from 'zustand';

type AuthStatus = 'unknown' | 'authenticated' | 'guest';

interface AuthState {
  status: AuthStatus;
  user: AuthUser | null;
  /**
   * Access token lives in MEMORY ONLY — never localStorage/sessionStorage,
   * so injected scripts can't exfiltrate it. A page reload loses it on
   * purpose; the httpOnly refresh cookie silently restores the session.
   */
  accessToken: string | null;
  setSession: (user: AuthUser, accessToken: string) => void;
  /** Sync identity fields after profile changes (e.g. onboarding completed, new avatar). */
  updateUser: (user: AuthUser) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>()((set) => ({
  status: 'unknown',
  user: null,
  accessToken: null,
  setSession: (user, accessToken) => set({ user, accessToken, status: 'authenticated' }),
  updateUser: (user) => set({ user }),
  clearSession: () => set({ user: null, accessToken: null, status: 'guest' }),
}));
