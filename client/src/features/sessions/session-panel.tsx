import { type RespondSessionInput, type SessionDto } from '@skillder/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, CalendarClock, CalendarPlus, Star } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { FormatBadge } from '@/components/ui/badge';
import { useAuthStore } from '@/stores/auth-store';
import { cn } from '@/lib/utils';
import { respondSession, sessionsKey, useSessions } from './api';
import { ProposeSessionModal } from './propose-session-modal';
import { ReviewModal } from './review-modal';
import { SessionStatusBadge } from './session-status-badge';

const whenLabel = (iso: string): string =>
  new Date(iso).toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

const SessionCard = ({
  session,
  onRespond,
  onReview,
  pending,
}: {
  session: SessionDto;
  onRespond: (action: RespondSessionInput['action']) => void;
  onReview: () => void;
  pending: boolean;
}) => {
  const meId = useAuthStore((s) => s.user?.id ?? '');
  const iAmProposer = session.proposedById === meId;

  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <SessionStatusBadge status={session.status} />
        <FormatBadge format={session.format} />
      </div>

      <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-ink">
        <span>{session.offeredSkill}</span>
        <ArrowRight size={14} className="text-primary-500" aria-hidden />
        <span>{session.wantedSkill}</span>
      </div>
      <div className="flex items-center gap-1.5 text-[13px] text-muted">
        <CalendarClock size={13} aria-hidden />
        {whenLabel(session.scheduledAt)}
      </div>
      {session.note && <p className="mt-2 mb-0 text-[13px] text-ink-2">“{session.note}”</p>}

      <div className="mt-3 flex flex-wrap gap-2">
        {session.status === 'proposed' &&
          (iAmProposer ? (
            <>
              <span className="text-[13px] text-muted">Waiting for a response…</span>
              <Button
                variant="ghost"
                size="sm"
                disabled={pending}
                onClick={() => onRespond('cancel')}
              >
                Cancel
              </Button>
            </>
          ) : (
            <>
              <Button size="sm" disabled={pending} onClick={() => onRespond('accept')}>
                Accept
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={pending}
                onClick={() => onRespond('decline')}
              >
                Decline
              </Button>
            </>
          ))}

        {session.status === 'accepted' && (
          <>
            <Button size="sm" disabled={pending} onClick={() => onRespond('complete')}>
              Mark completed
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={pending}
              onClick={() => onRespond('cancel')}
            >
              Cancel
            </Button>
          </>
        )}

        {session.status === 'completed' &&
          (session.reviewedByMe ? (
            <span className="text-[13px] text-success-fg">✓ You reviewed this session</span>
          ) : (
            <Button size="sm" onClick={onReview}>
              <Star size={13} aria-hidden />
              Leave a review
            </Button>
          ))}
      </div>
    </div>
  );
};

interface SessionPanelProps {
  matchId: string;
  partnerName: string;
  className?: string;
}

/** The sessions strip inside a conversation: propose, respond, complete, review. */
const SessionPanel = ({ matchId, partnerName, className }: SessionPanelProps) => {
  const { data: sessions } = useSessions(matchId);
  const queryClient = useQueryClient();
  const [proposing, setProposing] = useState(false);
  const [reviewing, setReviewing] = useState<SessionDto | null>(null);

  const respondMutation = useMutation({
    mutationFn: ({ id, action }: { id: string; action: RespondSessionInput['action'] }) =>
      respondSession(id, action),
    onSuccess: (updated) => {
      queryClient.setQueryData<SessionDto[]>(sessionsKey(matchId), (old) =>
        old?.map((s) => (s.id === updated.id ? updated : s)),
      );
    },
  });

  // Show anything still actionable, plus completed sessions awaiting my review.
  const active = (sessions ?? []).filter(
    (s) =>
      s.status === 'proposed' ||
      s.status === 'accepted' ||
      (s.status === 'completed' && !s.reviewedByMe),
  );

  return (
    <div className={cn('border-b border-border bg-surface-2/40 px-4 py-3', className)}>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-bold tracking-[0.06em] text-muted uppercase">Sessions</span>
        <Button variant="secondary" size="sm" onClick={() => setProposing(true)}>
          <CalendarPlus size={14} aria-hidden />
          Schedule
        </Button>
      </div>

      {active.length === 0 ? (
        <p className="m-0 text-[13px] text-muted">
          No active sessions. Propose a skill swap to get started.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {active.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              pending={respondMutation.isPending}
              onRespond={(action) => respondMutation.mutate({ id: session.id, action })}
              onReview={() => setReviewing(session)}
            />
          ))}
        </div>
      )}

      <ProposeSessionModal
        matchId={matchId}
        partnerName={partnerName}
        open={proposing}
        onClose={() => setProposing(false)}
      />
      <ReviewModal session={reviewing} onClose={() => setReviewing(null)} />
    </div>
  );
};

export { SessionPanel };
