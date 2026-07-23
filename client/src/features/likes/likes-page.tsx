import { type DiscoverProfile, type LikesResponse, type MatchDto } from '@skillder/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Crown, Heart, Lock, MapPin, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { AnimatedGradient } from '@/components/animated-gradient';
import { AppHeader } from '@/components/app-header';
import { EmptyState } from '@/components/empty-state';
import { Avatar, gradientFor } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StarRating } from '@/components/ui/star-rating';
import { MATCHES_QUERY_KEY, postSwipe } from '@/features/discover/api';
import { MatchModal } from '@/features/discover/match-modal';
import { useAuthStore } from '@/stores/auth-store';
import { LIKES_QUERY_KEY, useLikes } from './api';

const initialsOf = (name: string): string =>
  name
    .split(' ')
    .map((part) => part[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

const LikeCard = ({
  profile,
  onDecision,
  pending,
}: {
  profile: DiscoverProfile;
  onDecision: (direction: 'like' | 'pass') => void;
  pending: boolean;
}) => (
  <Card className="relative overflow-hidden p-5">
    <AnimatedGradient colors={['#6E45F2', '#B65EE3', '#FB5E40']} speed={0.05} blur="medium" />
    <div className="relative z-10 flex flex-col gap-4 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <Avatar
          name={profile.name}
          initials={initialsOf(profile.name)}
          gradient={gradientFor(profile.name)}
          imageUrl={profile.avatarUrl}
          size={52}
          ring
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="m-0 truncate text-base font-bold text-ink">{profile.name}</h3>
            <Badge className="bg-primary-50 text-primary-700">{profile.compatibility}%</Badge>
          </div>
          <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
            <MapPin size={12} aria-hidden />
            {profile.city}
            {profile.rating.count > 0 && (
              <>
                <span aria-hidden>·</span>
                <StarRating value={profile.rating.average} size={11} />
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {profile.skillsOffered.slice(0, 3).map((skill) => (
          <Badge key={skill.name} className="bg-success-bg text-success-fg">
            {skill.name}
          </Badge>
        ))}
      </div>

      <div className="mt-auto flex items-center gap-2 border-t border-border pt-3">
        <Button
          variant="secondary"
          size="sm"
          className="flex-1"
          disabled={pending}
          onClick={() => onDecision('pass')}
        >
          <X size={14} aria-hidden />
          Pass
        </Button>
        <Button size="sm" className="flex-1" disabled={pending} onClick={() => onDecision('like')}>
          <Heart size={14} aria-hidden />
          Like back
        </Button>
      </div>
    </div>
  </Card>
);

/** The free-plan teaser: the count is real, the faces are locked behind Premium. */
const LockedTeaser = ({ count }: { count: number }) => (
  <Card className="relative mx-auto max-w-[520px] overflow-hidden p-8 text-center">
    <div className="mb-5 flex items-center justify-center -space-x-4" aria-hidden>
      {Array.from({ length: Math.min(count, 5) || 3 }, (_, i) => (
        <span
          key={i}
          className="inline-flex h-14 w-14 items-center justify-center rounded-full border-2 border-surface bg-gradient-soft blur-[6px]"
        />
      ))}
    </div>
    <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-primary text-white shadow-glow">
      <Lock size={22} aria-hidden />
    </span>
    <h2 className="m-0 mb-1 text-2xl font-extrabold text-ink">
      {count > 0
        ? `${count} ${count === 1 ? 'person likes' : 'people like'} you`
        : 'See who likes you'}
    </h2>
    <p className="m-0 mx-auto mb-6 max-w-[340px] text-muted">
      {count > 0
        ? 'Go Premium to see their profiles and match instantly, no more waiting to swipe.'
        : 'When someone likes you, go Premium to see them here and match in one tap.'}
    </p>
    <Button asChild size="lg">
      <Link to="/app/premium">
        <Crown size={16} aria-hidden />
        Unlock with Premium
      </Link>
    </Button>
  </Card>
);

const LikesPage = () => {
  const isPremium = useAuthStore((s) => s.user?.isPremium ?? false);
  const { data, isPending, isError, refetch } = useLikes();
  const queryClient = useQueryClient();
  const [match, setMatch] = useState<MatchDto | null>(null);

  const swipeMutation = useMutation({
    mutationFn: ({ id, direction }: { id: string; direction: 'like' | 'pass' }) =>
      postSwipe(id, direction),
    onSuccess: (result) => {
      // Drop the swiped profile from the list and decrement the count.
      queryClient.setQueryData<LikesResponse>(LIKES_QUERY_KEY, (old) =>
        old
          ? {
              count: Math.max(0, old.count - 1),
              profiles: old.profiles.filter((p) => p.id !== result.targetId),
            }
          : old,
      );
      // Liking back someone who already liked you is always a match.
      if (result.match) {
        setMatch(result.match);
        void queryClient.invalidateQueries({ queryKey: MATCHES_QUERY_KEY });
      }
    },
  });

  return (
    <div className="min-h-screen bg-canvas">
      <AppHeader />

      <main className="container-page page-in pt-10 pb-16">
        <div className="mb-6 flex items-center gap-2.5">
          <Sparkles size={22} className="text-primary-500" aria-hidden />
          <h1 className="m-0 text-[28px] font-extrabold tracking-[-0.025em] text-ink">Likes you</h1>
          {data && data.count > 0 && (
            <Badge className="bg-primary-50 text-primary-700">{data.count}</Badge>
          )}
        </div>

        {isPending ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-52 rounded-lg" />
            ))}
          </div>
        ) : isError ? (
          <EmptyState
            title="Couldn't load your likes"
            body="The server didn't answer. Check your connection and try again."
            action={
              <Button size="sm" onClick={() => void refetch()}>
                Try again
              </Button>
            }
          />
        ) : !isPremium ? (
          <LockedTeaser count={data?.count ?? 0} />
        ) : data && data.profiles.length > 0 ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
            {data.profiles.map((profile) => (
              <LikeCard
                key={profile.id}
                profile={profile}
                pending={swipeMutation.isPending}
                onDecision={(direction) => swipeMutation.mutate({ id: profile.id, direction })}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Heart}
            title="No likes yet"
            body="Keep an eye on this space, when someone swipes right on you, they'll appear here to match in one tap."
            action={
              <Button asChild size="sm">
                <a href="/app">Start swiping</a>
              </Button>
            }
          />
        )}
      </main>

      <MatchModal match={match} onClose={() => setMatch(null)} />
    </div>
  );
};

export { LikesPage };
