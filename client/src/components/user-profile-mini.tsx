import { Star } from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';

export interface MiniUser {
  name: string;
  initials: string;
  gradient: string;
  rating: number;
  city: string;
}

interface UserProfileMiniProps {
  user: MiniUser;
  size?: 'sm' | 'md';
}

/** Avatar + name + rating + city inline block (tables, cards, testimonials). */
const UserProfileMini = ({ user, size = 'md' }: UserProfileMiniProps) => (
  <div className="inline-flex items-center gap-2.5">
    <Avatar
      name={user.name}
      initials={user.initials}
      gradient={user.gradient}
      size={size === 'sm' ? 28 : 36}
    />
    <div className="min-w-0">
      <div className={`font-semibold text-ink ${size === 'sm' ? 'text-[13px]' : 'text-sm'}`}>
        {user.name}
      </div>
      <div className="flex items-center gap-1 text-[11px] text-muted">
        <Star size={11} className="text-star" fill="currentColor" aria-hidden />
        <span className="font-semibold text-ink">{user.rating.toFixed(1)}</span>
        <span>·</span>
        <span>{user.city}</span>
      </div>
    </div>
  </div>
);

export { UserProfileMini };
