import { type ListingDetail } from '@skillder/shared';
import {
  Check,
  ChevronRight,
  Clock,
  Flag,
  MapPin,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { EmptyState } from '@/components/empty-state';
import { PublicNavbar } from '@/components/public-navbar';
import { Avatar, gradientFor } from '@/components/ui/avatar';
import { Badge, CategoryBadge, FormatBadge, WantBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StarRating } from '@/components/ui/star-rating';
import { ReportModal } from '@/features/reports/report-modal';
import { ReputationSection } from '@/features/sessions/reputation-section';
import { CATEGORIES } from '@/lib/categories';
import { useAuthStore } from '@/stores/auth-store';
import { useListing } from './api';

const initialsOf = (name: string): string =>
  name
    .split(' ')
    .map((part) => part[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

const OwnerSidebar = ({ listing }: { listing: ListingDetail }) => {
  const { owner } = listing;
  const authed = useAuthStore((s) => s.status === 'authenticated');
  const myId = useAuthStore((s) => s.user?.id);
  const [reporting, setReporting] = useState<'listing' | 'user' | null>(null);
  const memberSince = new Date(owner.memberSince).toLocaleDateString(undefined, {
    month: 'short',
    year: 'numeric',
  });

  return (
    <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
      <Card className="relative overflow-hidden p-6">
        <div className="absolute inset-x-0 top-0 h-[90px] bg-gradient-soft" aria-hidden />
        <div className="relative flex flex-col items-center gap-2 pt-7 text-center">
          <Avatar
            name={owner.name}
            initials={initialsOf(owner.name)}
            gradient={gradientFor(owner.name)}
            imageUrl={owner.avatarUrl}
            size={80}
            ring
          />
          <div>
            <div className="font-display text-xl font-bold text-ink">{owner.name}</div>
            <div className="text-[13px] text-muted">Member since {memberSince}</div>
          </div>
          {owner.rating.count > 0 ? (
            <div className="flex items-center gap-1.5">
              <StarRating value={owner.rating.average} size={15} />
              <span className="font-bold text-ink">{owner.rating.average.toFixed(1)}</span>
              <span className="text-[13px] text-muted">({owner.rating.count} reviews)</span>
            </div>
          ) : (
            <span className="text-[13px] text-muted">No reviews yet</span>
          )}
        </div>

        {owner.bio && <p className="mt-4 mb-0 text-sm leading-relaxed text-ink-2">{owner.bio}</p>}

        <div className="mt-4">
          <div className="mb-2 text-xs font-bold tracking-[0.06em] text-muted uppercase">
            Skills offered
          </div>
          <div className="flex flex-wrap gap-1.5">
            {owner.skillsOffered.map((skill) => (
              <Badge key={skill.name} className="bg-success-bg text-success-fg">
                <Check size={11} strokeWidth={2.5} aria-hidden />
                {skill.name}
              </Badge>
            ))}
          </div>
        </div>
        <div className="mt-4">
          <div className="mb-2 text-xs font-bold tracking-[0.06em] text-muted uppercase">
            Skills wanted
          </div>
          <div className="flex flex-wrap gap-1.5">
            {owner.skillsWanted.map((skill) => (
              <Badge key={skill.name} className="bg-primary-50 text-primary-700">
                <Target size={11} aria-hidden />
                {skill.name}
              </Badge>
            ))}
          </div>
        </div>

        <Button asChild size="lg" className="mt-5 w-full">
          <Link to={authed ? '/app' : '/auth'}>
            <Sparkles size={16} aria-hidden />
            {authed ? `Find ${owner.name.split(' ')[0]} in Discover` : 'Log in to match'}
          </Link>
        </Button>
        <p className="mt-2 mb-0 text-center text-xs text-muted">
          Matching happens in the swipe deck — mutual likes open a chat.
        </p>
      </Card>

      <Card className="p-5">
        <div className="mb-3 text-xs font-bold tracking-[0.06em] text-muted uppercase">Safety</div>
        <div className="flex flex-col gap-2.5">
          {[
            { icon: ShieldCheck, title: 'Verified member', sub: 'Email confirmed' },
            { icon: Clock, title: 'Active recently', sub: 'Listings are reviewed by moderators' },
          ].map(({ icon: Icon, title, sub }) => (
            <div key={title} className="flex items-start gap-2.5">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary-50 text-primary-700">
                <Icon size={14} aria-hidden />
              </span>
              <div>
                <div className="text-[13px] font-semibold text-ink">{title}</div>
                <div className="text-xs text-muted">{sub}</div>
              </div>
            </div>
          ))}
        </div>

        {authed && myId !== owner.id && (
          <div className="mt-4 flex flex-col gap-1 border-t border-border pt-3">
            <button
              type="button"
              onClick={() => setReporting('listing')}
              className="inline-flex cursor-pointer items-center gap-1.5 border-none bg-transparent p-0 text-left text-xs text-muted hover:text-error-fg"
            >
              <Flag size={11} aria-hidden />
              Report this listing
            </button>
            <button
              type="button"
              onClick={() => setReporting('user')}
              className="inline-flex cursor-pointer items-center gap-1.5 border-none bg-transparent p-0 text-left text-xs text-muted hover:text-error-fg"
            >
              <Flag size={11} aria-hidden />
              Report {owner.name.split(' ')[0]}
            </button>
          </div>
        )}
      </Card>

      <ReportModal
        open={reporting !== null}
        onClose={() => setReporting(null)}
        targetType={reporting === 'user' ? 'user' : 'listing'}
        targetId={reporting === 'user' ? owner.id : listing.id}
        targetLabel={reporting === 'user' ? owner.name : listing.title}
      />
    </aside>
  );
};

const SLOT_LABELS: Record<string, string> = {
  weekdays: 'Weekdays',
  weekends: 'Weekends',
  mornings: 'Mornings',
  afternoons: 'Afternoons',
  evenings: 'Evenings',
};

const ListingDetailPage = () => {
  const { id = '' } = useParams();
  const { data: listing, isPending, isError, refetch } = useListing(id);

  return (
    <div className="min-h-screen bg-canvas">
      <PublicNavbar />

      <div className="container-page page-in pt-6 pb-16">
        {isPending ? (
          <div className="grid gap-8 lg:grid-cols-[1.7fr_1fr]">
            <div className="flex flex-col gap-6">
              <Skeleton className="h-64 rounded-lg" />
              <Skeleton className="h-40 rounded-lg" />
            </div>
            <Skeleton className="h-96 rounded-lg" />
          </div>
        ) : isError || !listing ? (
          <EmptyState
            title="Listing not found"
            body="It may have been paused or removed. Browse what else is on offer."
            action={
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => void refetch()}>
                  Try again
                </Button>
                <Button size="sm" asChild>
                  <Link to="/browse">Back to browse</Link>
                </Button>
              </div>
            }
          />
        ) : (
          <>
            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="mb-5 flex items-center gap-1.5 text-[13px] text-muted"
            >
              <Link to="/browse" className="font-medium text-muted no-underline hover:text-ink">
                Browse
              </Link>
              <ChevronRight size={14} aria-hidden />
              <span>{CATEGORIES[listing.category].name}</span>
              <ChevronRight size={14} aria-hidden />
              <span className="max-w-[280px] truncate font-semibold text-ink">{listing.title}</span>
            </nav>

            <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
              {/* Main column */}
              <div className="flex flex-col gap-6">
                <Card className="p-8">
                  <div className="mb-4 flex flex-wrap gap-2">
                    <CategoryBadge category={listing.category} size="lg" />
                    <FormatBadge format={listing.format} />
                    <Badge className="bg-surface-2 text-ink-2" size="lg">
                      <MapPin size={12} aria-hidden />
                      {listing.owner.city}
                    </Badge>
                  </div>
                  <h1 className="mb-4 text-4xl leading-[1.15] font-extrabold tracking-[-0.025em] text-ink">
                    {listing.title}
                  </h1>
                  {listing.blurb && (
                    <p className="m-0 text-[17px] leading-relaxed text-ink-2">{listing.blurb}</p>
                  )}
                  <hr className="my-6 border-0 border-t border-border" />
                  <div className="mb-2 text-[13px] font-bold tracking-[0.06em] text-muted uppercase">
                    What I'm looking for in return
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {listing.looking.map((skill) => (
                      <WantBadge key={skill} size="lg">
                        {skill}
                      </WantBadge>
                    ))}
                  </div>
                </Card>

                <Card className="p-8">
                  <h2 className="mb-1.5 text-[22px] font-bold text-ink">Availability</h2>
                  <p className="mt-0 mb-4 text-muted">
                    When {listing.owner.name.split(' ')[0]} is usually free — schedule the exact
                    slot together after you match.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <FormatBadge format={listing.owner.preferences.format} size="lg" />
                    {listing.owner.preferences.availability.map((slot) => (
                      <Badge key={slot} size="lg" className="bg-primary-50 text-primary-700">
                        <Check size={12} strokeWidth={2.5} aria-hidden />
                        {SLOT_LABELS[slot] ?? slot}
                      </Badge>
                    ))}
                  </div>
                </Card>

                <ReputationSection
                  userId={listing.owner.id}
                  offeredSkills={listing.owner.skillsOffered.map((s) => s.name)}
                />
              </div>

              <OwnerSidebar listing={listing} />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export { ListingDetailPage };
