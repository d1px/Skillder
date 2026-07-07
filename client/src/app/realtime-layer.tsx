import { type MatchDto } from '@skillder/shared';
import { Outlet } from 'react-router';
import { useRealtime } from '@/features/chat/use-realtime';
import { MatchModal } from '@/features/discover/match-modal';
import { useSocketStore } from '@/stores/socket-store';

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
      <Outlet />
      <MatchModal match={match} onClose={() => clear(null)} />
    </>
  );
};

export { RealtimeLayer };
