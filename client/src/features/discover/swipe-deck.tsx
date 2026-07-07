import { type DiscoverProfile, type SwipeDirection } from '@skillder/shared';
import { Heart, Star, X } from 'lucide-react';
import { animate, motion, useMotionValue, useTransform, type PanInfo } from 'motion/react';
import { forwardRef, useCallback, useImperativeHandle, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { SwipeCard } from './swipe-card';

const CARD_W = 380;
const CARD_H = 520;
const THROW = 1200;
// Past this drag distance (or a hard flick), the swipe commits instead of springing back.
const COMMIT_X = 130;
const COMMIT_Y = 150;
const FLICK_V = 600;

const THROW_SPRING = { type: 'spring', stiffness: 200, damping: 28 } as const;
const SNAP_SPRING = { type: 'spring', stiffness: 320, damping: 26 } as const;

export interface DeckCardHandle {
  fling: (direction: SwipeDirection) => void;
}

interface DeckCardProps {
  profile: DiscoverProfile;
  onDecision: (direction: SwipeDirection) => void;
}

/** The interactive front card. Owns the drag gesture and the throw animation. */
const DeckCard = forwardRef<DeckCardHandle, DeckCardProps>(({ profile, onDecision }, ref) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  // Tilt follows horizontal drag, capped near ±15° at the edges.
  const rotate = useTransform(x, [-CARD_W, CARD_W], [-15, 15]);
  const likeOpacity = useTransform(x, [40, COMMIT_X], [0, 1]);
  const passOpacity = useTransform(x, [-COMMIT_X, -40], [1, 0]);
  const superOpacity = useTransform(y, [-COMMIT_Y, -50], [1, 0]);

  const fling = useCallback(
    (direction: SwipeDirection) => {
      animate(x, direction === 'like' ? THROW : direction === 'pass' ? -THROW : 0, THROW_SPRING);
      animate(y, direction === 'super' ? -THROW : 0, THROW_SPRING);
      // Advance once the card is visibly on its way out — it unmounts off-screen.
      window.setTimeout(() => onDecision(direction), 220);
    },
    [x, y, onDecision],
  );

  useImperativeHandle(ref, () => ({ fling }), [fling]);

  const handleDragEnd = (_event: unknown, info: PanInfo): void => {
    const { offset, velocity } = info;
    if (offset.y < -COMMIT_Y && Math.abs(offset.x) < 90) {
      fling('super');
    } else if (offset.x > COMMIT_X || velocity.x > FLICK_V) {
      fling('like');
    } else if (offset.x < -COMMIT_X || velocity.x < -FLICK_V) {
      fling('pass');
    } else {
      // Didn't clear the threshold — snap home.
      animate(x, 0, SNAP_SPRING);
      animate(y, 0, SNAP_SPRING);
    }
  };

  return (
    <motion.div
      className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing"
      style={{ x, y, rotate, zIndex: 10 }}
      drag
      dragSnapToOrigin={false}
      dragElastic={0.7}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      onDragEnd={handleDragEnd}
      whileTap={{ scale: 1.02 }}
    >
      {/* Direction stamps */}
      <motion.div
        style={{ opacity: likeOpacity }}
        className="pointer-events-none absolute top-8 left-6 z-20 -rotate-[18deg] rounded-lg border-4 border-success px-4 py-1.5 font-display text-3xl font-extrabold tracking-wide text-success"
      >
        LIKE
      </motion.div>
      <motion.div
        style={{ opacity: passOpacity }}
        className="pointer-events-none absolute top-8 right-6 z-20 rotate-[18deg] rounded-lg border-4 border-error px-4 py-1.5 font-display text-3xl font-extrabold tracking-wide text-error"
      >
        NOPE
      </motion.div>
      <motion.div
        style={{ opacity: superOpacity }}
        className="pointer-events-none absolute right-0 bottom-16 left-0 z-20 mx-auto w-fit -rotate-[8deg] rounded-lg border-4 border-info px-4 py-1.5 font-display text-3xl font-extrabold tracking-wide text-info"
      >
        SUPER
      </motion.div>

      <SwipeCard profile={profile} />
    </motion.div>
  );
});
DeckCard.displayName = 'DeckCard';

/** A round action button below the deck. */
const ActionButton = ({
  label,
  onClick,
  disabled,
  variant,
  size = 'md',
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  variant: 'pass' | 'super' | 'like';
  size?: 'md' | 'lg';
  children: React.ReactNode;
}) => {
  const tones = {
    pass: 'text-error border-error/30 hover:bg-error hover:text-white hover:border-error',
    super: 'text-info border-info/30 hover:bg-info hover:text-white hover:border-info',
    like: 'text-success border-success/30 hover:bg-success hover:text-white hover:border-success',
  };
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center rounded-full border-2 bg-surface shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 disabled:pointer-events-none disabled:opacity-40',
        size === 'lg' ? 'h-16 w-16' : 'h-14 w-14',
        tones[variant],
      )}
    >
      {children}
    </button>
  );
};

interface SwipeDeckProps {
  profiles: DiscoverProfile[];
  onDecision: (profile: DiscoverProfile, direction: SwipeDirection) => void;
  /** Blocks input (e.g. out of swipes, or a swipe request in flight). */
  disabled?: boolean;
  /** Rendered when the deck runs dry. */
  emptyState: React.ReactNode;
}

/**
 * The card deck: one interactive front card over two static "behind" cards
 * for depth. Buttons and drag both funnel through the same fling animation.
 */
const SwipeDeck = ({ profiles, onDecision, disabled = false, emptyState }: SwipeDeckProps) => {
  const [index, setIndex] = useState(0);
  const frontRef = useRef<DeckCardHandle>(null);

  const front = profiles[index];
  const behind = profiles.slice(index + 1, index + 3);

  const decide = useCallback(
    (direction: SwipeDirection) => {
      if (front) onDecision(front, direction);
      setIndex((i) => i + 1);
    },
    [front, onDecision],
  );

  const act = (direction: SwipeDirection): void => {
    if (!disabled && front) frontRef.current?.fling(direction);
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative" style={{ width: CARD_W, height: CARD_H, maxWidth: '90vw' }}>
        {front ? (
          <>
            {/* Depth cards behind the front one */}
            {behind.map((profile, i) => {
              const depth = i + 1;
              return (
                <div
                  key={profile.id}
                  aria-hidden
                  className="absolute inset-0 transition-transform duration-300 ease-out"
                  style={{
                    transform: `translateY(${depth * 14}px) scale(${1 - depth * 0.05})`,
                    zIndex: 3 - depth,
                  }}
                >
                  <SwipeCard profile={profile} />
                </div>
              );
            })}
            <DeckCard key={front.id} ref={frontRef} profile={front} onDecision={decide} />
          </>
        ) : (
          emptyState
        )}
      </div>

      {front && (
        <div className="flex items-center gap-5">
          <ActionButton label="Pass" variant="pass" onClick={() => act('pass')} disabled={disabled}>
            <X size={26} strokeWidth={2.5} aria-hidden />
          </ActionButton>
          <ActionButton
            label="Super match"
            variant="super"
            size="lg"
            onClick={() => act('super')}
            disabled={disabled}
          >
            <Star size={26} strokeWidth={2.5} aria-hidden />
          </ActionButton>
          <ActionButton label="Like" variant="like" onClick={() => act('like')} disabled={disabled}>
            <Heart size={26} strokeWidth={2.5} aria-hidden />
          </ActionButton>
        </div>
      )}
    </div>
  );
};

export { SwipeDeck };
