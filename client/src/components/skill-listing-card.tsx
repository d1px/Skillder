import { ArrowRight } from 'lucide-react';
import { CategoryBadge, FormatBadge, WantBadge, type SessionFormat } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { StarRating } from '@/components/ui/star-rating';
import { type MiniUser } from '@/components/user-profile-mini';
import { type CategoryId } from '@/lib/categories';

export interface ListingCardData {
  title: string;
  category: CategoryId;
  format: SessionFormat;
  looking: string[];
  user: MiniUser;
}

interface SkillListingCardProps {
  listing: ListingCardData;
  onClick?: () => void;
  onRequest?: () => void;
  compact?: boolean;
}

/** The signature listing card from the prototype browse grid. */
const SkillListingCard = ({
  listing,
  onClick,
  onRequest,
  compact = false,
}: SkillListingCardProps) => (
  <Card
    hover
    onClick={onClick}
    className={`group flex h-full flex-col gap-3.5 ${compact ? 'p-4' : 'p-5'}`}
  >
    <div className="flex flex-wrap items-center gap-2 [&>*]:group-hover:-translate-y-px">
      <CategoryBadge category={listing.category} />
      <FormatBadge format={listing.format} />
    </div>

    <h3
      className={`line-clamp-2 leading-[1.3] font-bold text-ink ${compact ? 'text-base' : 'text-lg'}`}
    >
      {listing.title}
    </h3>

    <div className="flex items-center gap-2.5">
      <Avatar
        name={listing.user.name}
        initials={listing.user.initials}
        gradient={listing.user.gradient}
        size={36}
      />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold text-ink">{listing.user.name}</div>
        <div className="flex items-center gap-1.5 text-xs text-muted">
          <StarRating value={listing.user.rating} size={12} />
          <span className="font-semibold text-ink">{listing.user.rating.toFixed(1)}</span>
          <span>·</span>
          <span className="truncate">{listing.user.city}</span>
        </div>
      </div>
    </div>

    <div className="mt-auto border-t border-dashed border-border pt-3">
      <div className="mb-1.5 text-[11px] font-semibold tracking-[0.04em] text-muted uppercase">
        Looking for
      </div>
      <div className="flex flex-wrap gap-1.5">
        {listing.looking.map((skill) => (
          <WantBadge key={skill}>{skill}</WantBadge>
        ))}
      </div>
    </div>

    <Button
      size="sm"
      className="w-full"
      onClick={(e) => {
        e.stopPropagation();
        (onRequest ?? onClick)?.();
      }}
    >
      Request exchange
      <ArrowRight size={14} aria-hidden />
    </Button>
  </Card>
);

export { SkillListingCard };
