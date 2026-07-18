import { type MatchDto } from '@skillder/shared';
import { lazy, Suspense } from 'react';
import { Outlet } from 'react-router';
import { LoadingScreen } from '@/components/loading-screen';
import { useRealtime } from '@/features/chat/use-realtime';
import { useSocketStore } from '@/stores/socket-store';

// Lazy so Motion (the animation library inside the modal) stays out of the
// initial bundle — this celebration only ever renders after a live match.
const MatchModal = lazy(() =>
  import('@/features/discover/match-modal').then((m) => ({ default: m.MatchModal })),
);

/**
 * Root layout that runs the socket lifecycle for the whole app and shows the
 * "It's a Match!" celebration whenever a match arrives over the wire — no
 * matter which page the user is on.
 */
const RealtimeLayer = () => {
  useRealtime();
  const incomingMatch = useSocketStore((s) => s.incomingMatch);
  const clear = useSocketStore((s) => s.setIncomingMatch);

  const match: MatchDto | null = incomingMatch
    ? { id: incomingMatch.matchId, user: incomingMatch.partner, matchedAt: incomingMatch.matchedAt }
    : null;

  return (
    <>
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
