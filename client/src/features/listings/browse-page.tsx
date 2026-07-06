import { type CategoryId } from '@skillder/shared';
import { LayoutGrid, List, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { EmptyState } from '@/components/empty-state';
import { Pagination } from '@/components/pagination';
import { PublicNavbar } from '@/components/public-navbar';
import { SearchBar } from '@/components/search-bar';
import { SkillListingCard } from '@/components/skill-listing-card';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { CATEGORIES, CATEGORY_IDS } from '@/lib/categories';
import { cn } from '@/lib/utils';
import { toCardData, useListings, type BrowseParams } from './api';
import { FilterSidebar, type BrowseFilters } from './filter-sidebar';
import { ListingRow } from './listing-row';

const parseCategories = (csv: string | null): CategoryId[] =>
  (csv ?? '')
    .split(',')
    .filter((c): c is CategoryId => (CATEGORY_IDS as readonly string[]).includes(c));

/**
 * Browse — the URL is the single source of truth for every filter, so pages
 * are shareable and the back button walks through filter history. The search
 * box debounces before it touches the URL.
 */
const BrowsePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [mobileFilters, setMobileFilters] = useState(false);

  const filters: BrowseFilters = {
    categories: parseCategories(searchParams.get('categories')),
    format: searchParams.get('format') ?? '',
    city: searchParams.get('city') ?? '',
    minRating: Number(searchParams.get('minRating') ?? 0),
  };
  const sort = searchParams.get('sort') ?? 'recent';
  const page = Number(searchParams.get('page') ?? 1);
  const urlQ = searchParams.get('q') ?? '';

  // Local echo of the search box; the URL only updates after the debounce.
  const [search, setSearch] = useState(urlQ);
  const debouncedSearch = useDebouncedValue(search, 300);

  const patchParams = (patch: Record<string, string>, resetPage = true): void => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [key, value] of Object.entries(patch)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        if (resetPage) next.delete('page');
        return next;
      },
      { replace: true },
    );
  };

  useEffect(() => {
    if (debouncedSearch !== urlQ) patchParams({ q: debouncedSearch });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sync one way: box → URL
  }, [debouncedSearch]);

  const params: BrowseParams = {
    ...(urlQ && { q: urlQ }),
    ...(filters.categories.length > 0 && { categories: filters.categories.join(',') }),
    ...(filters.format && { format: filters.format }),
    ...(filters.city && { city: filters.city }),
    ...(filters.minRating > 0 && { minRating: String(filters.minRating) }),
    sort,
    page: String(page),
  };

  const { data, isPending, isError, isPlaceholderData, refetch } = useListings(params);

  const applyFilters = (next: BrowseFilters): void => {
    patchParams({
      categories: next.categories.join(','),
      format: next.format,
      city: next.city,
      minRating: next.minRating > 0 ? String(next.minRating) : '',
    });
  };

  const resetAll = (): void => {
    setSearch('');
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const activeChips: { key: string; label: string; clear: () => void }[] = [
    ...filters.categories.map((c) => ({
      key: `cat-${c}`,
      label: CATEGORIES[c].name,
      clear: () =>
        applyFilters({ ...filters, categories: filters.categories.filter((x) => x !== c) }),
    })),
    ...(filters.format
      ? [
          {
            key: 'fmt',
            label: filters.format,
            clear: () => applyFilters({ ...filters, format: '' }),
          },
        ]
      : []),
    ...(filters.city
      ? [{ key: 'city', label: filters.city, clear: () => applyFilters({ ...filters, city: '' }) }]
      : []),
    ...(filters.minRating > 0
      ? [
          {
            key: 'rating',
            label: `${filters.minRating}★+`,
            clear: () => applyFilters({ ...filters, minRating: 0 }),
          },
        ]
      : []),
  ];

  const openListing = (id: string): void => void navigate(`/listings/${id}`);

  return (
    <div className="min-h-screen bg-canvas">
      <PublicNavbar />

      <div className="container-page page-in pt-8 pb-20">
        <div className="mb-6">
          <h1 className="mb-1.5 text-[40px] font-extrabold tracking-[-0.03em] text-ink">
            Find your match
          </h1>
          <p className="m-0 text-muted">
            Search active skill listings from members across {CATEGORY_IDS.length} categories.
          </p>
        </div>

        <div className="mb-6">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search for a skill, language, or topic…"
            size="lg"
          />
        </div>

        <div className="flex items-start gap-8">
          {/* Sidebar — desktop */}
          <div className="hidden w-[260px] shrink-0 lg:block">
            <FilterSidebar filters={filters} onChange={applyFilters} onReset={resetAll} />
          </div>

          <div className="min-w-0 flex-1">
            {/* Toolbar */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm text-muted" aria-live="polite">
                {data ? (
                  <>
                    Showing <strong className="text-ink">{data.items.length}</strong> of{' '}
                    <strong className="text-ink">{data.total}</strong> listings
                  </>
                ) : (
                  'Loading listings…'
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  className="lg:hidden"
                  onClick={() => setMobileFilters(true)}
                >
                  <SlidersHorizontal size={14} aria-hidden />
                  Filters
                </Button>
                <label className="flex items-center gap-1.5 text-[13px] text-muted">
                  Sort:
                  <Select
                    aria-label="Sort listings"
                    className="w-[150px]"
                    value={sort}
                    onChange={(e) => patchParams({ sort: e.target.value }, false)}
                  >
                    <option value="recent">Most recent</option>
                    <option value="rating">Highest rated</option>
                    <option value="reviews">Most reviewed</option>
                  </Select>
                </label>
                <div className="hidden rounded-lg bg-surface-2 p-[3px] sm:flex">
                  {(
                    [
                      { key: 'grid', icon: LayoutGrid, label: 'Grid view' },
                      { key: 'list', icon: List, label: 'List view' },
                    ] as const
                  ).map(({ key, icon: Icon, label }) => (
                    <button
                      key={key}
                      type="button"
                      aria-label={label}
                      aria-pressed={view === key}
                      onClick={() => setView(key)}
                      className={cn(
                        'inline-flex h-[30px] w-8 cursor-pointer items-center justify-center rounded-md border-none transition-colors',
                        view === key
                          ? 'bg-surface text-ink shadow-xs'
                          : 'bg-transparent text-muted',
                      )}
                    >
                      <Icon size={14} aria-hidden />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Active filter chips */}
            {activeChips.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-1.5">
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.clear}
                    aria-label={`Remove filter ${chip.label}`}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-pill border-none bg-primary-50 py-1.5 pr-1.5 pl-3 font-display text-xs font-semibold text-primary-700"
                  >
                    {chip.label}
                    <span className="inline-flex h-[18px] w-[18px] items-center justify-center rounded-full bg-primary-200">
                      <X size={11} strokeWidth={2.5} aria-hidden />
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* Results */}
            {isPending ? (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
                {Array.from({ length: 6 }, (_, i) => (
                  <Skeleton key={i} className="h-[320px] rounded-lg" />
                ))}
              </div>
            ) : isError ? (
              <EmptyState
                title="Couldn't load listings"
                body="The server didn't answer. Check your connection and try again."
                action={
                  <Button size="sm" onClick={() => void refetch()}>
                    Try again
                  </Button>
                }
              />
            ) : data && data.items.length === 0 ? (
              <EmptyState
                title="No listings match those filters"
                body="Try widening your category or rating filters, or clear the search box and start fresh."
                action={
                  <Button size="sm" onClick={resetAll}>
                    Reset filters
                  </Button>
                }
              />
            ) : data ? (
              <div className={cn(isPlaceholderData && 'opacity-60 transition-opacity')}>
                {view === 'grid' ? (
                  <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
                    {data.items.map((listing) => (
                      <SkillListingCard
                        key={listing.id}
                        listing={toCardData(listing)}
                        onClick={() => openListing(listing.id)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {data.items.map((listing) => (
                      <ListingRow
                        key={listing.id}
                        listing={listing}
                        onClick={() => openListing(listing.id)}
                      />
                    ))}
                  </div>
                )}
                <Pagination
                  page={data.page}
                  totalPages={data.totalPages}
                  onChange={(p) => patchParams({ page: String(p) }, false)}
                />
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Mobile filter sheet */}
      {mobileFilters && (
        <div
          className="fixed inset-0 z-[200] flex items-end bg-ink/40 lg:hidden"
          onClick={() => setMobileFilters(false)}
        >
          <div
            className="max-h-[90vh] w-full overflow-y-auto rounded-t-[20px] bg-surface p-6"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Filters"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="m-0 text-lg font-bold text-ink">Filters</h2>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Close filters"
                onClick={() => setMobileFilters(false)}
              >
                <X size={18} aria-hidden />
              </Button>
            </div>
            <FilterSidebar filters={filters} onChange={applyFilters} onReset={resetAll} />
            <Button className="mt-4 w-full" onClick={() => setMobileFilters(false)}>
              Show {data?.total ?? 0} listings
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export { BrowsePage };
