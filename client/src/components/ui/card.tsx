import { cn } from '@/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Lift + violet border on hover (prototype .card-hover). */
  hover?: boolean;
}

/** Prototype .card: surface, 12px radius, hairline border, soft shadow. */
const Card = ({ className, hover = false, ...props }: CardProps) => (
  <div
    className={cn(
      'rounded-lg border border-border bg-surface shadow-sm transition-all duration-300',
      hover &&
        'cursor-pointer hover:-translate-y-[3px] hover:border-primary-300 hover:shadow-md dark:hover:border-primary-400',
      className,
    )}
    {...props}
  />
);

export { Card };
