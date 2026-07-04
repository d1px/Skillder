import { cn } from '@/lib/utils';

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

/** Prototype .input: 44px field with violet focus ring (ring color flips per theme). */
const Input = ({ className, type = 'text', ...props }: InputProps) => (
  <input
    type={type}
    className={cn(
      'h-11 w-full rounded-md border border-border-strong bg-surface px-3.5 text-sm text-ink outline-none',
      'transition-[border-color,box-shadow] duration-150 placeholder:text-muted-2',
      'focus:border-primary-500 focus:ring-4 focus:ring-focus-ring dark:focus:border-primary-400',
      className,
    )}
    {...props}
  />
);

export { Input };
