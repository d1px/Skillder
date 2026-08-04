import { type ApiEnvelope, type AppSettingsDto, type MatchDto } from '@skillder/shared';
import { lazy, Suspense, useEffect } from 'react';
import { Outlet } from 'react-router';
import { ScrollToHash } from '@/app/scroll-to-hash';
import { LoadingScreen } from '@/components/loading-screen';
import { useRealtime } from '@/features/chat/use-realtime';
import { api } from '@/lib/api';
import { useSocketStore } from '@/stores/socket-store';
import { useThemeStore } from '@/stores/theme-store';

// Lazy so Motion (the animation library inside the modal) stays out of the
// initial bundle, this celebration only ever renders after a live match.
const MatchModal = lazy(() =>
  import('@/features/discover/match-modal').then((m) => ({ default: m.MatchModal })),
);

/**
 * Root layout that runs the socket lifecycle for the whole app and shows the
 * "It's a Match!" celebration whenever a match arrives over the wire, no
 * matter which page the user is on.
 */
const RealtimeLayer = () => {
  useRealtime();
  const incomingMatch = useSocketStore((s) => s.incomingMatch);
  const clear = useSocketStore((s) => s.setIncomingMatch);

  // Load app-wide settings once on boot (guests included) so an admin-forced
  // theme applies before login; live changes arrive over the socket.
  useEffect(() => {
    void api
      .get<ApiEnvelope<AppSettingsDto>>('/settings')
      .then((res) => {
        if (res.data.success && res.data.data) {
          useThemeStore.getState().setForcedTheme(res.data.data.forcedTheme);
        }
      })
      .catch(() => {
        /* settings are a nicety, never block boot on them */
      });
  }, []);

  const match: MatchDto | null = incomingMatch
    ? { id: incomingMatch.matchId, user: incomingMatch.partner, matchedAt: incomingMatch.matchedAt }
    : null;

  return (
    <>
      <ScrollToHash />
      {/* Branded fallback while a lazy route chunk loads. */}
      <Suspense fallback={<LoadingScreen />}>
        <Outlet />
      </Suspense>
      {match && (
        <Suspense fallback={null}>
          <MatchModal match={match} onClose={() => clear(null)} />
        </Suspense>
      )}
    </>
  );
};

export { RealtimeLayer };
