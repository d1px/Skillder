import { type MatchDto } from '@skillder/shared';
import { Heart, MapPin, MessageCircle, UserX } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { AnimatedGradient } from '@/components/animated-gradient';
import { AppHeader } from '@/components/app-header';
import { EmptyState } from '@/components/empty-state';
import { Avatar, gradientFor } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { GlowingEffect } from '@/components/ui/glowing-effect';
import { Skeleton } from '@/components/ui/skeleton';
import { StarRating } from '@/components/ui/star-rating';
import { useMatches, useUnmatch } from './api';

const initialsOf = (name: string): string =>
  name
    .split(' ')
    .map((part) => part[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

const MatchCard = ({ match }: { match: MatchDto }) => {
  const { user } = match;
  const [confirming, setConfirming] = useState(false);
  const remove = useUnmatch();
  const matchedOn = new Date(match.matchedAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="relative h-full rounded-lg">
      <GlowingEffect spread={36} glow proximity={56} inactiveZone={0.05} borderWidth={2} />
      <Card className="relative h-full overflow-hidden p-5">
        <AnimatedGradient colors={['#6E45F2', '#34D7A8', '#B65EE3']} speed={0.05} blur="medium" />
        <div className="relative z-10 flex flex-col gap-4 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <Avatar
              name={user.name}
              initials={initialsOf(user.name)}
              gradient={gradientFor(user.name)}
              imageUrl={user.avatarUrl}
              size={52}
              ring
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="m-0 truncate text-base font-bold text-ink">{user.name}</h3>
                <Badge className="bg-primary-50 text-primary-700">{user.compatibility}%</Badge>
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
                <MapPin size={12} aria-hidden />
                {user.city}
                {user.rating.count > 0 && (
                  <>
                    <span aria-hidden>·</span>
                    <StarRating value={user.rating.average} size={11} />
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {user.skillsOffered.slice(0, 3).map((skill) => (
              <Badge key={skill.name} className="bg-success-bg text-success-fg">
                {skill.name}
              </Badge>
            ))}
          </div>

          {confirming ? (
            <div className="mt-auto flex flex-col gap-2 border-t border-border pt-3">
              <span className="text-xs text-muted">
                Remove {user.name}? This deletes your chat.
              </span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  className="flex-1"
                  onClick={() => setConfirming(false)}
                  disabled={remove.isPending}
                >
                  Keep
                </Button>
                <Button
                  size="sm"
                  className="flex-1 bg-error-bg text-error-fg hover:opacity-90"
                  onClick={() => remove.mutate(match.id)}
                  disabled={remove.isPending}
                >
                  {remove.isPending ? 'Removing…' : 'Remove'}
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="text-xs text-muted">Matched {matchedOn}</span>
                <button
                  type="button"
                  onClick={() => setConfirming(true)}
                  aria-label={`Remove ${user.name}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-muted transition-colors hover:text-error-fg"
                >
                  <UserX size={13} aria-hidden />
                  Remove
                </button>
              </div>
              <Button asChild size="sm">
                <Link to={`/messages/${match.id}`}>
                  <MessageCircle size={14} aria-hidden />
                  Message
                </Link>
              </Button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

const MatchesPage = () => {
  const { data: matches, isPending, isError, refetch } = useMatches();

  return (
    <div className="relative min-h-screen overflow-hidden bg-canvas">
      <AnimatedGradient colors={['#6E45F2', '#FB5E40', '#B65EE3']} speed={0.04} blur="heavy" />
      <AppHeader />

      <main className="container-page page-in relative z-10 pt-10 pb-16">
        <div className="mb-6 flex items-center gap-2.5">
          <Heart size={22} className="text-secondary-500" aria-hidden />
          <h1 className="m-0 text-[28px] font-extrabold tracking-[-0.025em] text-ink">
            Your matches
          </h1>
          {matches && matches.length > 0 && (
            <Badge className="bg-primary-50 text-primary-700">{matches.length}</Badge>
          )}
        </div>

        {isPending ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-52 rounded-lg" />
            ))}
          </div>
        ) : isError ? (
          <EmptyState
            title="Couldn't load your matches"
            body="The server didn't answer. Check your connection and try again."
            action={
              <Button size="sm" onClick={() => void refetch()}>
                Try again
              </Button>
            }
          />
        ) : matches.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="No matches yet"
            body="Head to Discover and start swiping. When someone you like likes you back, they'll show up here."
            action={
              <Button asChild size="sm">
                <a href="/app">Start swiping</a>
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
            {matches.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export { MatchesPage };
