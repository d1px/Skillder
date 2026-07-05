import { cn } from '@/lib/utils';
import { AVATAR_GRADIENTS } from '@/lib/categories';

interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  name: string;
  initials: string;
  /** CSS gradient string; falls back to a deterministic pick from the palette. */
  gradient?: string;
  /** Uploaded photo — when set it covers the gradient/initials. */
  imageUrl?: string | null;
  size?: number;
  /** Double ring for stacked/hero avatars (prototype `ring` prop). */
  ring?: boolean;
}

/** Same user → same gradient, no storage needed: hash the name into the palette. */
export const gradientFor = (seed: string): string => {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length] as string;
};

/** Photo avatar when `imageUrl` is set; initials on a gradient otherwise. */
const Avatar = ({
  name,
  initials,
  gradient,
  imageUrl,
  size = 40,
  ring = false,
  className,
  style,
  ...props
}: AvatarProps) => (
  <span
    title={name}
    className={cn(
      'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-display font-bold tracking-[-0.02em] text-white select-none',
      'transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.04]',
      className,
    )}
    style={{
      width: size,
      height: size,
      fontSize: size * 0.38,
      background: imageUrl ? 'var(--color-surface-2)' : (gradient ?? gradientFor(name)),
      boxShadow: ring
        ? '0 0 0 3px var(--color-surface), 0 0 0 5px var(--color-primary-200)'
        : undefined,
      ...style,
    }}
    {...props}
  >
    {imageUrl ? <img src={imageUrl} alt="" className="h-full w-full object-cover" /> : initials}
  </span>
);

export { Avatar, type AvatarProps };
