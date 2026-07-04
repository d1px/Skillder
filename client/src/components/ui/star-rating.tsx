import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StarRatingProps {
  value: number;
  size?: number;
  showValue?: boolean;
  /** When set, stars become buttons and call back with 1–5. */
  onChange?: (value: number) => void;
  className?: string;
}

const STARS = [1, 2, 3, 4, 5] as const;

const StarRating = ({
  value,
  size = 14,
  showValue = false,
  onChange,
  className,
}: StarRatingProps) => {
  const interactive = onChange !== undefined;
  return (
    <span
      className={cn('inline-flex items-center gap-0.5', className)}
      role="img"
      aria-label={`${value.toFixed(1)} out of 5 stars`}
    >
      {STARS.map((star) => {
        const filled = star <= Math.round(value);
        return (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => onChange?.(star)}
            className={cn(
              'inline-flex border-none bg-transparent p-0 leading-none',
              interactive ? 'cursor-pointer' : 'cursor-default',
              filled ? 'text-star' : 'text-star-empty',
            )}
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
            tabIndex={interactive ? 0 : -1}
          >
            <Star size={size} fill={filled ? 'currentColor' : 'transparent'} aria-hidden />
          </button>
        );
      })}
      {showValue && (
        <span className="ml-1 text-[13px] font-semibold text-ink">{value.toFixed(1)}</span>
      )}
    </span>
  );
};

export { StarRating };
