import { type CSSProperties, useMemo, useRef } from 'react';
import { useDimensions } from '@/hooks/use-debounced-dimensions';
import { cn } from '@/lib/utils';

interface AnimatedGradientProps {
  /** One drifting blob per colour. Pass brand hexes. */
  colors: string[];
  /** Higher = faster drift (one cycle lasts `1 / speed` seconds). */
  speed?: number;
  blur?: 'light' | 'medium' | 'heavy';
  className?: string;
}

const BLUR: Record<NonNullable<AnimatedGradientProps['blur']>, string> = {
  light: 'blur-2xl',
  medium: 'blur-3xl',
  heavy: 'blur-[100px]',
};

interface Blob {
  top: string;
  left: string;
  scale: number;
  vars: CSSProperties;
}

/**
 * Randomise ONCE per mount.
 *
 * The upstream component called `Math.random()` inline in the render body, so
 * every parent re-render reshuffled each blob's position and drift targets and
 * they visibly jumped. That is very noticeable on interactive screens (Discover
 * re-renders on every swipe). Memoising keeps each blob's path stable.
 */
const useBlobs = (count: number, speed: number): Blob[] =>
  useMemo(
    () =>
      Array.from({ length: count }, () => ({
        top: `${Math.random() * 50}%`,
        left: `${Math.random() * 50}%`,
        scale: Math.random() < 0.5 ? 0.6 : 1.4,
        vars: {
          '--background-gradient-speed': `${1 / speed}s`,
          '--tx-1': Math.random() - 0.5,
          '--ty-1': Math.random() - 0.5,
          '--tx-2': Math.random() - 0.5,
          '--ty-2': Math.random() - 0.5,
          '--tx-3': Math.random() - 0.5,
          '--ty-3': Math.random() - 0.5,
          '--tx-4': Math.random() - 0.5,
          '--ty-4': Math.random() - 0.5,
        } as CSSProperties,
      })),
    [count, speed],
  );

/**
 * Soft, slowly drifting blobs of colour — an ambient animated background.
 * Adapted from the 21st.dev "animated gradient with SVG" component to this
 * project: Tailwind v4 utility (`animate-background-gradient` + keyframes live
 * in index.css and are frozen by the global reduced-motion rule), theme-aware
 * opacity via `[data-theme]`, and our `cn` / hooks conventions.
 *
 * Drop it inside a `relative overflow-hidden` parent and give the content
 * `relative z-10` so it sits above the colour.
 */
const AnimatedGradient = ({
  colors,
  speed = 5,
  blur = 'light',
  className,
}: AnimatedGradientProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { width, height } = useDimensions(containerRef);
  const size = Math.max(width, height);
  const blobs = useBlobs(colors.length, speed);

  return (
    <div
      ref={containerRef}
      aria-hidden
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
    >
      <div className={cn('absolute inset-0', BLUR[blur])}>
        {blobs.map((blob, index) => (
          <svg
            key={index}
            className="absolute animate-background-gradient"
            style={{ ...blob.vars, top: blob.top, left: blob.left }}
            width={size * blob.scale}
            height={size * blob.scale}
            viewBox="0 0 100 100"
          >
            <circle
              cx="50"
              cy="50"
              r="50"
              fill={colors[index]}
              // Light mode used to be twice as strong as dark (0.30 vs 0.15).
              // On a light card that saturates the surface and drags body text
              // under the contrast floor, so the blobs are now the quieter of
              // the two. They still read as colour, just as a tint.
              className="opacity-[0.28] dark:opacity-[0.18]"
            />
          </svg>
        ))}
      </div>
    </div>
  );
};

export { AnimatedGradient };
