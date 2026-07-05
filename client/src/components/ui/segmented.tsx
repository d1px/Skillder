import { cn } from '@/lib/utils';

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  'aria-label': string;
  className?: string;
}

/** Pill-track segmented control (prototype filter sidebar). */
const Segmented = <T extends string>({
  options,
  value,
  onChange,
  className,
  ...aria
}: SegmentedProps<T>) => (
  <div
    role="radiogroup"
    aria-label={aria['aria-label']}
    className={cn('grid gap-0.5 rounded-[10px] bg-surface-2 p-[3px]', className)}
    style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}
  >
    {options.map((option) => {
      const active = option.value === value;
      return (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={active}
          onClick={() => onChange(option.value)}
          className={cn(
            'cursor-pointer rounded-lg border-none px-1 py-2 text-[13px] font-semibold transition-all duration-150',
            active ? 'bg-surface text-ink shadow-xs' : 'bg-transparent text-muted',
          )}
        >
          {option.label}
        </button>
      );
    })}
  </div>
);

export { Segmented };
