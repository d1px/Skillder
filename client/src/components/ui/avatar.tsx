import { cn } from '@/lib/utils';

interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  name: string;
  initials: string;
  /** CSS gradient string (see AVATAR_GRADIENTS in lib/categories). */
  gradient: string;
  size?: number;
  /** Double ring for stacked/hero avatars (prototype `ring` prop). */
  ring?: boolean;
}

/** Initials avatar on a per-user gradient. Photos replace this in the profile phase. */
const Avatar = ({
  name,
  initials,
  gradient,
  size = 40,
  ring = false,
  className,
  style,
  ...props
}: AvatarProps) => (
  <span
    title={name}
    className={cn(
      'inline-flex shrink-0 items-center justify-center rounded-full font-display font-bold tracking-[-0.02em] text-white select-none',
      'transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.04]',
      className,
    )}
    style={{
      width: size,
      height: size,
      fontSize: size * 0.38,
      background: gradient,
      boxShadow: ring
        ? '0 0 0 3px var(--color-surface), 0 0 0 5px var(--color-primary-200)'
        : undefined,
      ...style,
    }}
    {...props}
  >
    {initials}
  </span>
);

export { Avatar, type AvatarProps };
