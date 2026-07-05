import { cn } from '@/lib/utils';

type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

/** Multiline sibling of Input — same border, focus ring and placeholder styling. */
const Textarea = ({ className, ...props }: TextareaProps) => (
  <textarea
    className={cn(
      'min-h-[120px] w-full resize-y rounded-md border border-border-strong bg-surface px-3.5 py-3 text-sm text-ink outline-none',
      'transition-[border-color,box-shadow] duration-150 placeholder:text-muted-2',
      'focus:border-primary-500 focus:ring-4 focus:ring-focus-ring dark:focus:border-primary-400',
      className,
    )}
    {...props}
  />
);

export { Textarea };
