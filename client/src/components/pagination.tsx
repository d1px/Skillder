import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

/** Numbered pagination (prototype browse footer). Hidden when there's one page. */
const Pagination = ({ page, totalPages, onChange }: PaginationProps) => {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="mt-8 flex justify-center gap-1.5">
      <Button
        variant="secondary"
        size="icon-sm"
        aria-label="Previous page"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft size={16} aria-hidden />
      </Button>
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
        <button
          key={p}
          type="button"
          aria-label={`Page ${p}`}
          aria-current={p === page ? 'page' : undefined}
          onClick={() => onChange(p)}
          className={cn(
            'h-9 w-9 cursor-pointer rounded-md font-display text-sm font-semibold transition-colors',
            p === page
              ? 'border-none bg-ink text-canvas'
              : 'border border-border-strong bg-surface text-ink hover:border-ink',
          )}
        >
          {p}
        </button>
      ))}
      <Button
        variant="secondary"
        size="icon-sm"
        aria-label="Next page"
        disabled={page === totalPages}
        onClick={() => onChange(page + 1)}
      >
        <ChevronRight size={16} aria-hidden />
      </Button>
    </nav>
  );
};

export { Pagination };
