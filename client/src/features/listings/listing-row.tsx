import { type Listing } from '@skillder/shared';
import { ArrowRight, MapPin } from 'lucide-react';
import { CategoryBadge, FormatBadge, WantBadge } from '@/components/ui/badge';
import { Avatar, gradientFor } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { StarRating } from '@/components/ui/star-rating';

interface ListingRowProps {
  listing: Listing;
  onClick: () => void;
}

/** Horizontal card for the browse list view (prototype ListingRow). */
const ListingRow = ({ listing, onClick }: ListingRowProps) => (
  <Card hover onClick={onClick} className="flex items-center gap-5 p-5">
    <Avatar
      name={listing.owner.name}
      initials={listing.owner.name
        .split(' ')
        .map((p) => p[0] ?? '')
        .join('')
        .slice(0, 2)
        .toUpperCase()}
      gradient={gradientFor(listing.owner.name)}
      imageUrl={listing.owner.avatarUrl}
      size={56}
    />
    <div className="min-w-0 flex-1">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <CategoryBadge category={listing.category} />
        <FormatBadge format={listing.format} />
      </div>
      <h3 className="mb-1.5 text-[17px] font-bold text-ink">{listing.title}</h3>
      <div className="flex flex-wrap items-center gap-2 text-[13px] text-muted">
        <span className="font-semibold text-ink">{listing.owner.name}</span>
        <span>·</span>
        <StarRating value={listing.owner.rating.average} size={12} />
        <span className="font-semibold text-ink">{listing.owner.rating.average.toFixed(1)}</span>
        <span>·</span>
        <span className="inline-flex items-center gap-1">
          <MapPin size={12} aria-hidden />
          {listing.owner.city}
        </span>
      </div>
    </div>
    <div className="hidden flex-col items-end gap-2 md:flex">
      <div className="text-[11px] font-semibold tracking-[0.05em] text-muted uppercase">Wants</div>
      <div className="flex gap-1">
        {listing.looking.slice(0, 2).map((skill) => (
          <WantBadge key={skill}>{skill}</WantBadge>
        ))}
      </div>
    </div>
    <Button
      size="sm"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      View <ArrowRight size={14} aria-hidden />
    </Button>
  </Card>
);

export { ListingRow };
