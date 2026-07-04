import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: (value: string) => void;
  placeholder?: string;
  size?: 'md' | 'lg';
  autoFocus?: boolean;
  className?: string;
}

/** Prototype search bar: icon + borderless input + clear + gradient submit. */
const SearchBar = ({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search for a skill…',
  size = 'md',
  autoFocus,
  className,
}: SearchBarProps) => {
  const isLg = size === 'lg';
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.(value);
      }}
      className={cn(
        'flex items-center gap-2 rounded-lg border border-border-strong bg-surface shadow-sm',
        isLg ? 'h-15 py-2 pr-2 pl-4.5' : 'h-12 py-1.5 pr-1.5 pl-3.5',
        className,
      )}
    >
      <Search size={isLg ? 22 : 18} className="shrink-0 text-muted" aria-hidden />
      <input
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className={cn(
          'min-w-0 flex-1 border-none bg-transparent text-ink outline-none placeholder:text-muted-2',
          isLg ? 'text-[17px]' : 'text-[15px]',
        )}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="inline-flex cursor-pointer border-none bg-transparent p-1.5 text-muted"
        >
          <X size={16} aria-hidden />
        </button>
      )}
      <Button type="submit" size={isLg ? 'md' : 'sm'}>
        Search
      </Button>
    </form>
  );
};

export { SearchBar };
