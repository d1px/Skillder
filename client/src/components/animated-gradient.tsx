import { type CSSProperties, useMemo, useRef } from 'react';
import { useDimensions } from '@/hooks/use-debounced-dimensions';
import { cn } from '@/lib/utils';

interface AnimatedGradientProps {
  /** Blob colours — pass brand hexes. */
  colors: string[];
  /** Higher = faster drift. */
  speed?: number;
  blur?: 'light' | 'medium' | 'heavy';
  className?: string;
}

const randomInt = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const BLUR: Record<NonNullable<AnimatedGradientProps['blur']>, string> = {
  light: 'blur-2xl',
  medium: 'blur-3xl',
  heavy: 'blur-[100px]',
};

/**
 * Soft, slowly drifting blobs of colour — an ambient animated background.
 * Adapted from a 21st.dev component to this project: Tailwind v4 utility
 * (`animate-background-gradient` + keyframes live in index.css, and pause under
 * reduced motion), theme-aware opacity, and our `cn`/hook conventions.
 */
const AnimatedGradient = ({
  colors,
  speed = 5,
  blur = 'light',
  className,
}: AnimatedGradientProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const dimensions = useDimensions(containerRef);

  const circleSize = useMemo(
    () => Math.max(dimensions.width, dimensions.height),
    [dimensions.width, dimensions.height],
  );

  return (
    <div
      ref={containerRef}
      aria-hidden
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
    >
      <div className={cn('absolute inset-0', BLUR[blur])}>
        {colors.map((color, index) => (
          <svg
            // Position is randomised once per mount; index key is fine here.
            key={index}
            className="absolute animate-background-gradient"
            style={
              {
                top: `${Math.random() * 50}%`,
                left: `${Math.random() * 50}%`,
                '--background-gradient-speed': `${1 / speed}s`,
                '--tx-1': Math.random() - 0.5,
                '--ty-1': Math.random() - 0.5,
                '--tx-2': Math.random() - 0.5,
                '--ty-2': Math.random() - 0.5,
                '--tx-3': Math.random() - 0.5,
                '--ty-3': Math.random() - 0.5,
                '--tx-4': Math.random() - 0.5,
                '--ty-4': Math.random() - 0.5,
              } as CSSProperties
            }
            width={circleSize * randomInt(0.5, 1.5)}
            height={circleSize * randomInt(0.5, 1.5)}
            viewBox="0 0 100 100"
          >
            <circle
              cx="50"
              cy="50"
              r="50"
              fill={color}
              className="opacity-30 dark:opacity-[0.15]"
            />
          </svg>
        ))}
      </div>
    </div>
  );
};

export { AnimatedGradient };
