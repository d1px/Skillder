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

/**
 * Read-only mode renders plain spans (the wrapper's role="img" + label carry
 * the meaning — and read-only stars must be nestable inside buttons/links).
 * Interactive mode renders real buttons per star.
 */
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
        const icon = (
          <Star size={size} fill={filled ? 'currentColor' : 'transparent'} aria-hidden />
        );
        const colorClass = filled ? 'text-star' : 'text-star-empty';

        return interactive ? (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className={cn(
              'inline-flex cursor-pointer border-none bg-transparent p-0 leading-none',
              colorClass,
            )}
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
          >
            {icon}
          </button>
        ) : (
          <span key={star} className={cn('inline-flex leading-none', colorClass)}>
            {icon}
          </span>
        );
      })}
      {showValue && (
        <span className="ml-1 text-[13px] font-semibold text-ink">{value.toFixed(1)}</span>
      )}
    </span>
  );
};

export { StarRating };
