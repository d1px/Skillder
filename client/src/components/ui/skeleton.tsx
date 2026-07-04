import { cn } from '@/lib/utils';

/** Shimmer placeholder (prototype .skel). Size it with width/height classes. */
const Skeleton = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('skel', className)} aria-hidden {...props} />
);

export { Skeleton };
