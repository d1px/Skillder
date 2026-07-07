import { useMutation, useQueryClient } from '@tanstack/react-query';
import { BadgeCheck, CircleAlert, Plus, ThumbsUp } from 'lucide-react';
import { Avatar, gradientFor } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StarRating } from '@/components/ui/star-rating';
import { getApiError } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
import { cn } from '@/lib/utils';
import { endorseSkill, reputationKey, useReputation } from './api';

const initialsOf = (name: string): string =>
  name
    .split(' ')
    .map((part) => part[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

interface ReputationSectionProps {
  userId: string;
  /** Owner's offered skills — endorsable even before they have any endorsements. */
  offeredSkills: string[];
}

/** Reviews + endorsements + rating for a member profile (listing detail). */
const ReputationSection = ({ userId, offeredSkills }: ReputationSectionProps) => {
  const { data: reputation, isPending } = useReputation(userId);
  const isAuthenticated = useAuthStore((s) => s.status === 'authenticated');
  const myId = useAuthStore((s) => s.user?.id ?? '');
  const queryClient = useQueryClient();

  const endorseMutation = useMutation({
    mutationFn: (skill: string) => endorseSkill(userId, skill),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: reputationKey(userId) }),
  });

  if (isPending) {
    return (
      <Card className="flex flex-col gap-3 p-8">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-24 w-full" />
      </Card>
    );
  }

  const rep = reputation;
  const isOwnProfile = myId === userId;

  // Merge offered skills with their endorsement counts (0 if none yet).
  const endorsementBySkill = new Map(rep?.endorsements.map((e) => [e.skill, e]) ?? []);
  const skillChips = offeredSkills.map((name) => {
    const summary = endorsementBySkill.get(name.toLowerCase());
    return {
      name,
      count: summary?.count ?? 0,
      endorsedByMe: summary?.endorsedByMe ?? false,
    };
  });

  return (
    <Card className="flex flex-col gap-6 p-8">
      {/* Rating summary */}
      <div>
        <h2 className="mb-4 text-[22px] font-bold text-ink">Reputation</h2>
        {rep && rep.rating.count > 0 ? (
          <div className="flex flex-wrap items-center gap-6">
            <div className="text-center">
              <div className="font-display text-[56px] leading-none font-extrabold tracking-[-0.04em] text-ink">
                {rep.rating.average.toFixed(1)}
              </div>
              <StarRating value={rep.rating.average} size={16} />
              <div className="mt-1.5 text-[13px] text-muted">{rep.rating.count} reviews</div>
            </div>
            <div className="flex flex-col gap-1 text-sm text-muted">
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck size={15} className="text-success" aria-hidden />
                {rep.sessionsCompleted} completed{' '}
                {rep.sessionsCompleted === 1 ? 'session' : 'sessions'}
              </span>
            </div>
          </div>
        ) : (
          <p className="m-0 text-sm text-muted">No reviews yet — be the first exchange.</p>
        )}
      </div>

      {/* Endorsements */}
      {skillChips.length > 0 && (
        <div>
          <div className="mb-2.5 text-xs font-bold tracking-[0.06em] text-muted uppercase">
            Skill endorsements
          </div>
          <div className="flex flex-wrap gap-2">
            {skillChips.map((chip) => (
              <button
                key={chip.name}
                type="button"
                disabled={!isAuthenticated || isOwnProfile || endorseMutation.isPending}
                onClick={() => endorseMutation.mutate(chip.name)}
                title={
                  isOwnProfile
                    ? 'You cannot endorse yourself'
                    : isAuthenticated
                      ? 'Endorse this skill'
                      : 'Log in to endorse'
                }
                className={cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-pill border px-3 py-1.5 font-display text-[13px] font-semibold transition-colors disabled:cursor-default',
                  chip.endorsedByMe
                    ? 'border-primary-300 bg-primary-50 text-primary-700'
                    : 'border-border-strong bg-surface text-ink-2 enabled:hover:border-primary-400',
                )}
              >
                {chip.endorsedByMe ? (
                  <ThumbsUp size={13} aria-hidden />
                ) : (
                  <Plus size={13} aria-hidden />
                )}
                {chip.name}
                {chip.count > 0 && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-surface-2 px-1.5 text-[11px]">
                    {chip.count}
                  </span>
                )}
              </button>
            ))}
          </div>
          {endorseMutation.isError && (
            <p role="alert" className="mt-2 flex items-center gap-1.5 text-[13px] text-error-fg">
              <CircleAlert size={14} aria-hidden />
              {getApiError(endorseMutation.error).message}
            </p>
          )}
        </div>
      )}

      {/* Reviews */}
      {rep && rep.reviews.length > 0 && (
        <div className="flex flex-col gap-4 border-t border-border pt-5">
          {rep.reviews.map((review) => (
            <div key={review.id} className="flex gap-3">
              <Avatar
                name={review.reviewerName}
                initials={initialsOf(review.reviewerName)}
                gradient={gradientFor(review.reviewerName)}
                imageUrl={review.reviewerAvatarUrl}
                size={40}
              />
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-ink">{review.reviewerName}</span>
                  <StarRating value={review.rating} size={12} />
                  <span className="text-xs text-muted">
                    {new Date(review.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>
                {review.text && (
                  <p className="mt-1 mb-0 text-sm leading-relaxed text-ink-2">{review.text}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

export { ReputationSection };
