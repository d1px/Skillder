import { type SessionFormat } from '@skillder/shared';
import { cva, type VariantProps } from 'class-variance-authority';
import {
  ArrowDownUp,
  Check,
  CheckCheck,
  Clock,
  MapPin,
  Shuffle,
  Wifi,
  X,
  type LucideIcon,
} from 'lucide-react';
import { CATEGORIES, type CategoryId } from '@/lib/categories';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  // Prototype .badge
  'inline-flex items-center gap-1.5 rounded-pill font-display leading-none font-semibold tracking-[-0.01em] whitespace-nowrap transition-transform duration-300',
  {
    variants: {
      size: {
        md: 'h-6 px-2.5 text-xs',
        lg: 'h-[30px] px-3.5 text-[13px]',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
);

interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

const Badge = ({ className, size, ...props }: BadgeProps) => (
  <span className={cn(badgeVariants({ size }), className)} {...props} />
);

/* ---------------------------------------------------------------- */

interface CategoryBadgeProps extends Omit<BadgeProps, 'children'> {
  category: CategoryId;
}

const CategoryBadge = ({ category, className, size, ...props }: CategoryBadgeProps) => {
  const meta = CATEGORIES[category];
  const Icon = meta.icon;
  return (
    <Badge size={size} className={cn(meta.tone, className)} {...props}>
      <Icon size={size === 'lg' ? 14 : 12} strokeWidth={2.5} aria-hidden />
      {meta.name}
    </Badge>
  );
};

/* ---------------------------------------------------------------- */

export type ExchangeStatus = 'pending' | 'accepted' | 'completed' | 'rejected';

const STATUS_META: Record<ExchangeStatus, { label: string; icon: LucideIcon; tone: string }> = {
  pending: { label: 'Pending', icon: Clock, tone: 'bg-warning-bg text-warning-fg' },
  accepted: { label: 'Accepted', icon: Check, tone: 'bg-success-bg text-success-fg' },
  completed: { label: 'Completed', icon: CheckCheck, tone: 'bg-info-bg text-info-fg' },
  rejected: { label: 'Rejected', icon: X, tone: 'bg-error-bg text-error-fg' },
};

interface StatusBadgeProps extends Omit<BadgeProps, 'children'> {
  status: ExchangeStatus;
}

const StatusBadge = ({ status, className, size, ...props }: StatusBadgeProps) => {
  const meta = STATUS_META[status];
  const Icon = meta.icon;
  return (
    <Badge size={size} className={cn(meta.tone, className)} {...props}>
      <Icon size={12} strokeWidth={2.5} aria-hidden />
      {meta.label}
    </Badge>
  );
};

/* ---------------------------------------------------------------- */

// Canonical union lives in the shared API contract; re-exported here so UI
// consumers keep one import site.
export type { SessionFormat };

const FORMAT_ICON: Record<SessionFormat, LucideIcon> = {
  Online: Wifi,
  'In-Person': MapPin,
  Both: Shuffle,
};

interface FormatBadgeProps extends Omit<BadgeProps, 'children'> {
  format: SessionFormat;
}

/**
 * Display labels. The stored values (`SESSION_FORMATS`) are part of the API
 * contract and live in the database, so they stay as they are; only what the
 * reader sees is spelled out.
 */
const FORMAT_LABEL: Record<SessionFormat, string> = {
  Online: 'Online',
  'In-Person': 'In person',
  Both: 'Both',
};

const FormatBadge = ({ format, className, size, ...props }: FormatBadgeProps) => {
  const Icon = FORMAT_ICON[format];
  return (
    <Badge size={size} className={cn('bg-surface-2 text-ink-2', className)} {...props}>
      <Icon size={12} strokeWidth={2.5} aria-hidden />
      {FORMAT_LABEL[format]}
    </Badge>
  );
};

/* ---------------------------------------------------------------- */

/** Violet "looking for" pill used on listing cards and detail pages. */
const WantBadge = ({ className, size, children, ...props }: BadgeProps) => (
  <Badge size={size} className={cn('bg-primary-50 text-primary-700', className)} {...props}>
    {size === 'lg' && <ArrowDownUp size={12} aria-hidden />}
    {children}
  </Badge>
);

export { Badge, badgeVariants, CategoryBadge, StatusBadge, FormatBadge, WantBadge };
