import { SESSION_FORMATS, type CategoryId } from '@skillder/shared';
import { MapPin } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Segmented } from '@/components/ui/segmented';
import { StarRating } from '@/components/ui/star-rating';
import { CATEGORIES, CATEGORY_IDS } from '@/lib/categories';
import { cn } from '@/lib/utils';

export interface BrowseFilters {
  categories: CategoryId[];
  format: string;
  city: string;
  minRating: number;
}

interface FilterSidebarProps {
  filters: BrowseFilters;
  onChange: (filters: BrowseFilters) => void;
  onReset: () => void;
}

const FilterSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="border-b border-border py-4">
    <div className="mb-2.5 text-xs font-bold tracking-[0.06em] text-muted uppercase">{title}</div>
    {children}
  </div>
);

/** The prototype's refine panel — category checkboxes, format, city, rating. */
const FilterSidebar = ({ filters, onChange, onReset }: FilterSidebarProps) => {
  const toggleCategory = (id: CategoryId): void => {
    const next = filters.categories.includes(id)
      ? filters.categories.filter((c) => c !== id)
      : [...filters.categories, id];
    onChange({ ...filters, categories: next });
  };

  return (
    <aside aria-label="Filters">
      <div className="mb-1 flex items-center justify-between">
        <div className="font-display text-[15px] font-bold text-ink">Refine</div>
        <button
          type="button"
          onClick={onReset}
          className="cursor-pointer border-none bg-transparent p-0 text-[13px] font-semibold text-primary-600"
        >
          Reset all
        </button>
      </div>

      <FilterSection title="Category">
        {CATEGORY_IDS.map((id) => (
          <label
            key={id}
            className="flex cursor-pointer items-center gap-2.5 py-1.5 text-sm text-ink"
          >
            <input
              type="checkbox"
              className="checkbox"
              checked={filters.categories.includes(id)}
              onChange={() => toggleCategory(id)}
            />
            {CATEGORIES[id].name}
          </label>
        ))}
      </FilterSection>

      <FilterSection title="Format">
        <Segmented
          aria-label="Session format"
          options={[
            { value: 'Any', label: 'Any' },
            ...SESSION_FORMATS.map((f) => ({ value: f, label: f })),
          ]}
          value={filters.format || 'Any'}
          onChange={(value) => onChange({ ...filters, format: value === 'Any' ? '' : value })}
        />
      </FilterSection>

      <FilterSection title="Location">
        <div className="relative">
          <MapPin
            size={16}
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
          />
          <Input
            aria-label="City or country"
            placeholder="City or country"
            className="pl-9"
            value={filters.city}
            onChange={(e) => onChange({ ...filters, city: e.target.value })}
          />
        </div>
      </FilterSection>

      <FilterSection title="Rating">
        {[5, 4, 3].map((stars) => {
          const active = filters.minRating === stars;
          return (
            <button
              key={stars}
              type="button"
              aria-pressed={active}
              onClick={() => onChange({ ...filters, minRating: active ? 0 : stars })}
              className={cn(
                'mb-1 flex w-full cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors',
                active
                  ? 'border-primary-300 bg-primary-50 font-semibold text-primary-700'
                  : 'border-transparent bg-transparent font-medium text-ink hover:bg-surface-2',
              )}
            >
              <StarRating value={stars} size={13} />
              {stars}★ & above
            </button>
          );
        })}
      </FilterSection>
    </aside>
  );
};

export { FilterSidebar };
