import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'light' | 'dark';

interface ThemeState {
  /** The user's own choice, kept even while an admin theme overrides it. */
  theme: Theme;
  /** Admin-forced app-wide theme; while set, it wins over `theme`. */
  forcedTheme: Theme | null;
  setTheme: (theme: Theme) => void;
  setForcedTheme: (theme: Theme | null) => void;
  toggle: () => void;
}

const applyTheme = (theme: Theme): void => {
  document.documentElement.setAttribute('data-theme', theme);
};

const systemTheme = (): Theme =>
  window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

/**
 * Theme state lives in Zustand (client state, server state stays in
 * TanStack Query). Persisted to localStorage under `skillder-theme`; an
 * inline script in index.html reads the same key before first paint so the
 * page never flashes the wrong theme.
 *
 * The admin can force one theme on everyone (`forcedTheme`, loaded from
 * /api/settings on boot and pushed live over the socket). While forced, the
 * personal choice is kept but not applied, and never persisted, so a stale
 * forced value can't stick after the admin hands the choice back.
 */
export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: systemTheme(),
      forcedTheme: null,
      setTheme: (theme) => {
        set({ theme });
        applyTheme(get().forcedTheme ?? theme);
      },
      setForcedTheme: (forcedTheme) => {
        set({ forcedTheme });
        applyTheme(forcedTheme ?? get().theme);
      },
      toggle: () => {
        get().setTheme(get().theme === 'dark' ? 'light' : 'dark');
      },
    }),
    {
      name: 'skillder-theme',
      partialize: (state) => ({ theme: state.theme }),
      onRehydrateStorage: () => (state) => {
        if (state) applyTheme(state.forcedTheme ?? state.theme);
      },
    },
  ),
);
