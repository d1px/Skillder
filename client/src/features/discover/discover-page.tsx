import { type DiscoverProfile, type MatchDto, type SwipeDirection } from '@skillder/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ChevronRight,
  Infinity as InfinityIcon,
  MessageCircle,
  RotateCw,
  Sparkles,
  Star,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { AnimatedGradient } from '@/components/animated-gradient';
import { AppHeader } from '@/components/app-header';
import { FloatingPaths } from '@/components/ui/background-paths';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useLikes } from '@/features/likes/api';
import { getApiError } from '@/lib/api';
import { cn } from '@/lib/utils';
import { DISCOVER_QUERY_KEY, MATCHES_QUERY_KEY, postSwipe, useDiscover } from './api';
import { MatchModal } from './match-modal';
import { SwipeDeck } from './swipe-deck';

/** Banner nudging the user toward the "who liked you" screen when likes exist. */
const LikesBanner = () => {
  const { data } = useLikes();
  if (!data || data.count === 0) return null;

  return (
    <Link
      to="/app/likes"
      className="mb-4 flex w-[380px] max-w-[90vw] items-center gap-3 rounded-2xl border border-primary-100 bg-gradient-soft px-4 py-3 no-underline transition-colors hover:border-primary-200"
    >
      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-primary text-white shadow-glow">
        <Sparkles size={16} aria-hidden />
      </span>
      <span className="min-w-0 flex-1 text-sm font-semibold text-ink">
        {data.count} {data.count === 1 ? 'person likes' : 'people like'} you
      </span>
      <ChevronRight size={18} className="text-primary-600" aria-hidden />
    </Link>
  );
};

/** Small pill showing the daily swipe budget (or unlimited for premium). */
const SwipeCounter = ({ remaining }: { remaining: number | null }) => {
  if (remaining === null) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-pill bg-gradient-primary px-3.5 py-1.5 font-display text-[13px] font-bold text-white shadow-glow">
        <InfinityIcon size={14} aria-hidden />
        Unlimited swipes
      </span>
    );
  }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-pill px-3.5 py-1.5 font-display text-[13px] font-bold',
        remaining > 3 ? 'bg-surface-2 text-ink-2' : 'bg-warning-bg text-warning-fg',
      )}
    >
      <Zap size={14} aria-hidden />
      {remaining} {remaining === 1 ? 'swipe' : 'swipes'} left today
    </span>
  );
};

/** Rolling 48h Super Like budget (both tiers have one). */
const SuperCounter = ({ remaining }: { remaining: number | null }) => {
  if (remaining === null) return null;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-pill px-3.5 py-1.5 font-display text-[13px] font-bold',
        remaining > 0 ? 'bg-info-bg text-info' : 'bg-surface-2 text-muted',
      )}
    >
      <Star size={14} aria-hidden />
      {remaining} {remaining === 1 ? 'Super Like' : 'Super Likes'} left
    </span>
  );
};

const OutOfSwipes = () => (
  <div className="flex h-full flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border-strong bg-surface p-8 text-center">
    <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-soft text-primary-600">
      <Zap size={28} aria-hidden />
    </span>
    <h3 className="m-0 text-xl font-bold text-ink">You're out of swipes for today</h3>
    <p className="m-0 max-w-[300px] text-sm text-muted">
      Free accounts get 10 swipes a day. Come back tomorrow, or go Premium for unlimited swipes and
      a visibility boost.
    </p>
    <Button asChild size="sm">
      <Link to="/app/premium">
        <Sparkles size={14} aria-hidden />
        Go Premium
      </Link>
    </Button>
  </div>
);

const DeckEmpty = ({ onRefresh, loading }: { onRefresh: () => void; loading: boolean }) => (
  <div className="flex h-full flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border-strong bg-surface p-8 text-center">
    <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-soft text-primary-600">
      <Sparkles size={28} aria-hidden />
    </span>
    <h3 className="m-0 text-xl font-bold text-ink">You've seen everyone for now</h3>
    <p className="m-0 max-w-[300px] text-sm text-muted">
      New members join every day. Check back soon, or refresh to look again.
    </p>
    <Button variant="secondary" size="sm" onClick={onRefresh} disabled={loading}>
      <RotateCw size={14} aria-hidden />
      {loading ? 'Looking…' : 'Refresh'}
    </Button>
  </div>
);

const DiscoverPage = () => {
  const { data, isPending, isError, refetch, isFetching } = useDiscover();
  const queryClient = useQueryClient();

  // `remaining` is driven by swipe responses after the first load, so it stays
  // accurate without refetching the whole deck on every swipe.
  const [remaining, setRemaining] = useState<number | null>(null);
  const [superRemaining, setSuperRemaining] = useState<number | null>(null);
  const [match, setMatch] = useState<MatchDto | null>(null);
  const [superSent, setSuperSent] = useState<MatchDto | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (data) {
      setRemaining(data.swipesRemaining);
      setSuperRemaining(data.superLikesRemaining);
    }
  }, [data]);

  const swipeMutation = useMutation({
    mutationFn: ({ profile, direction }: { profile: DiscoverProfile; direction: SwipeDirection }) =>
      postSwipe(profile.id, direction),
    onSuccess: (result) => {
      setRemaining(result.swipesRemaining);
      setSuperRemaining(result.superLikesRemaining);
      setErrorMsg(null);
      if (result.match) {
        void queryClient.invalidateQueries({ queryKey: MATCHES_QUERY_KEY });
        // Celebrate only a real mutual like; a one-sided Super Like instead
        // shows a quiet "your chat is open" note.
        if (result.mutual) {
          setMatch(result.match);
        } else {
          setSuperSent(result.match);
        }
      }
    },
    onError: (error) => {
      // The card already left the deck (optimistic). Surface the reason;
      // the daily-limit case flips `remaining` to 0 and locks the deck.
      const { message, fields } = getApiError(error);
      setErrorMsg(message);
      const detail = fields as unknown as
        { swipesRemaining?: number; superLikesRemaining?: number } | undefined;
      if (detail?.swipesRemaining === 0) setRemaining(0);
      if (detail?.superLikesRemaining === 0) setSuperRemaining(0);
    },
  });

  const outOfSwipes = remaining === 0;

  const refresh = (): void => {
    void queryClient.resetQueries({ queryKey: DISCOVER_QUERY_KEY });
    void refetch();
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-canvas">
      <AnimatedGradient
        colors={['#6E45F2', '#B65EE3', '#FB5E40', '#14B987']}
        speed={0.04}
        blur="heavy"
      />
      <FloatingPaths position={1} />
      <FloatingPaths position={-1} />
      <AppHeader />

      <main className="container-page page-in relative z-10 flex flex-col items-center pt-8 pb-16">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <h1 className="m-0 text-[32px] font-extrabold tracking-[-0.025em] text-ink">Discover</h1>
          <p className="m-0 text-muted">
            Swipe right to trade skills. Swipe up to Super Like and chat right away.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <SwipeCounter remaining={remaining} />
            <SuperCounter remaining={superRemaining} />
          </div>
        </div>

        <LikesBanner />

        {errorMsg && (
          <p role="alert" className="mb-4 text-sm font-medium text-error-fg">
            {errorMsg}
          </p>
        )}

        {superSent && (
          <Link
            to={`/messages/${superSent.id}`}
            className="mb-4 flex w-[380px] max-w-[90vw] items-center gap-3 rounded-2xl border border-primary-100 bg-gradient-soft px-4 py-3 no-underline transition-colors hover:border-primary-200"
          >
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-primary text-white shadow-glow">
              <Star size={16} aria-hidden />
            </span>
            <span className="min-w-0 flex-1 text-sm font-semibold text-ink">
              Super Like sent to {superSent.user.name.split(' ')[0]}, your chat is open
            </span>
            <MessageCircle size={18} className="text-primary-600" aria-hidden />
          </Link>
        )}

        {isPending ? (
          <Skeleton className="h-[520px] w-[380px] max-w-[90vw] rounded-2xl" />
        ) : isError ? (
          <div className="flex h-[520px] w-[380px] max-w-[90vw] flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border-strong bg-surface text-center">
            <p className="m-0 text-muted">Couldn't load the deck.</p>
            <Button size="sm" onClick={() => void refetch()}>
              Try again
            </Button>
          </div>
        ) : outOfSwipes ? (
          <div className="h-[520px] w-[380px] max-w-[90vw]">
            <OutOfSwipes />
          </div>
        ) : (
          <SwipeDeck
            key={`batch-${data?.profiles[0]?.id ?? 'empty'}`}
            profiles={data?.profiles ?? []}
            onDecision={(profile, direction) => swipeMutation.mutate({ profile, direction })}
            disabled={outOfSwipes}
            emptyState={<DeckEmpty onRefresh={refresh} loading={isFetching} />}
          />
        )}
      </main>

      <MatchModal match={match} onClose={() => setMatch(null)} />
    </div>
  );
};

export { DiscoverPage };
