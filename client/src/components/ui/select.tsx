import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;

/** Styled native select (prototype browse toolbar) — accessible for free. */
const Select = ({ className, children, ...props }: SelectProps) => (
  <div className={cn('relative', className)}>
    <select
      className={cn(
        'h-11 w-full cursor-pointer appearance-none rounded-md border border-border-strong bg-surface pr-9 pl-3.5 text-sm font-medium text-ink outline-none',
        'transition-[border-color,box-shadow] duration-150',
        'focus:border-primary-500 focus:ring-4 focus:ring-focus-ring dark:focus:border-primary-400',
      )}
      {...props}
    >
      {children}
    </select>
    <ChevronDown
      size={16}
      aria-hidden
      className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted"
    />
  </div>
);

export { Select };
