import { type DiscoverProfile } from '@skillder/shared';
import { MapPin, Sparkles, Target } from 'lucide-react';
import { AnimatedGradient } from '@/components/animated-gradient';
import { Avatar, gradientFor } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { StarRating } from '@/components/ui/star-rating';
import { CATEGORIES } from '@/lib/categories';
import { cn } from '@/lib/utils';

const initialsOf = (name: string): string =>
  name
    .split(' ')
    .map((part) => part[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

const compatibilityTone = (score: number): string => {
  if (score >= 70) return 'bg-success text-white';
  if (score >= 40) return 'bg-warning text-white';
  return 'bg-surface-2 text-ink-2';
};

/**
 * The face of a discovery card. Purely presentational, the deck owns all
 * drag/gesture state and passes a settled profile in.
 */
const SwipeCard = ({ profile }: { profile: DiscoverProfile }) => (
  <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-lg">
    {/* Header: gradient banner with avatar + compatibility */}
    <div className="relative h-[168px] shrink-0 bg-gradient-primary">
      <div className="absolute inset-0 overflow-hidden">
        <AnimatedGradient
          colors={['#6E45F2', '#B65EE3', '#FB5E40', '#34D7A8']}
          speed={0.05}
          blur="medium"
        />
        <div className="absolute inset-0 bg-gradient-mesh opacity-60" aria-hidden />
      </div>
      {profile.isPremium && (
        <span className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 rounded-pill bg-black/25 px-2.5 py-1 font-display text-[11px] font-bold text-white backdrop-blur-sm">
          <Sparkles size={11} aria-hidden />
          Premium
        </span>
      )}
      <span
        className={cn(
          'absolute top-3 right-3 z-10 inline-flex items-center gap-1 rounded-pill px-2.5 py-1 font-display text-xs font-bold shadow-sm',
          compatibilityTone(profile.compatibility),
        )}
        title="How well your skills trade"
      >
        {profile.compatibility}% match
      </span>
      <div className="absolute -bottom-9 left-6 z-10">
        <Avatar
          name={profile.name}
          initials={initialsOf(profile.name)}
          gradient={gradientFor(profile.name)}
          imageUrl={profile.avatarUrl}
          size={76}
          ring
        />
      </div>
    </div>

    {/* Body */}
    <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-6 pt-11 pb-5">
      <div>
        <h2 className="m-0 text-[22px] font-extrabold tracking-[-0.02em] text-ink">
          {profile.name}
        </h2>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-[13px] text-muted">
          <span className="inline-flex items-center gap-1">
            <MapPin size={13} aria-hidden />
            {profile.city}
          </span>
          {profile.rating.count > 0 && (
            <>
              <span aria-hidden>·</span>
              <StarRating value={profile.rating.average} size={12} />
              <span className="font-semibold text-ink">{profile.rating.average.toFixed(1)}</span>
            </>
          )}
        </div>
      </div>

      {profile.bio && (
        <p className="m-0 line-clamp-3 text-sm leading-relaxed text-ink-2">{profile.bio}</p>
      )}

      <div>
        <div className="mb-2 text-[11px] font-bold tracking-[0.06em] text-muted uppercase">
          Can teach you
        </div>
        <div className="flex flex-wrap gap-1.5">
          {profile.skillsOffered.slice(0, 4).map((skill) => {
            const meta = CATEGORIES[skill.category];
            return (
              <Badge key={skill.name} className={meta.tone}>
                <meta.icon size={12} strokeWidth={2.5} aria-hidden />
                {skill.name}
              </Badge>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-2 text-[11px] font-bold tracking-[0.06em] text-muted uppercase">
          Wants to learn
        </div>
        <div className="flex flex-wrap gap-1.5">
          {profile.skillsWanted.slice(0, 4).map((skill) => (
            <Badge key={skill.name} className="bg-primary-50 text-primary-700">
              <Target size={11} aria-hidden />
              {skill.name}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  </div>
);

export { SwipeCard };
