import { TrendingDown, TrendingUp, type LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type StatsTone = 'primary' | 'coral' | 'mint' | 'amber' | 'blue';

const TONE_CLASSES: Record<StatsTone, string> = {
  primary: 'bg-primary-50 text-primary-700',
  coral: 'bg-secondary-50 text-secondary-700',
  mint: 'bg-success-bg text-success-fg',
  amber: 'bg-warning-bg text-warning-fg',
  blue: 'bg-info-bg text-info-fg',
};

interface StatsCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  /** Percent change badge; omit to hide. */
  trend?: number;
  tone?: StatsTone;
  className?: string;
}

/** KPI card used on the user dashboard and admin overview. */
const StatsCard = ({
  icon: Icon,
  label,
  value,
  trend,
  tone = 'primary',
  className,
}: StatsCardProps) => (
  <Card className={cn('flex flex-col gap-3 p-4.5', className)}>
    <div className="flex items-center justify-between">
      <span
        className={cn(
          'inline-flex h-9 w-9 items-center justify-center rounded-[10px]',
          TONE_CLASSES[tone],
        )}
      >
        <Icon size={18} aria-hidden />
      </span>
      {trend !== undefined && (
        <span
          className={cn(
            'inline-flex items-center gap-0.5 text-xs font-semibold',
            trend >= 0 ? 'text-success' : 'text-error',
          )}
        >
          {trend >= 0 ? (
            <TrendingUp size={12} aria-hidden />
          ) : (
            <TrendingDown size={12} aria-hidden />
          )}
          {trend >= 0 ? '+' : ''}
          {trend}%
        </span>
      )}
    </div>
    <div>
      <div className="font-display text-[28px] leading-none font-extrabold tracking-[-0.02em] text-ink">
        {value}
      </div>
      <div className="mt-1 text-[13px] text-muted">{label}</div>
    </div>
  </Card>
);

export { StatsCard };
