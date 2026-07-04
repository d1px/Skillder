// SkillForge — Browse / Search page
const FilterSidebar = ({ filters, onChange, onReset, totalShown, totalAll, mobile, onCloseMobile }) => {
  const cats = window.SF_DATA.categories;

  const CategorySection = (
    <FilterSection title="Category">
      {cats.map(c => {
        const active = filters.categories.includes(c.id);
        return (
          <label key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0', cursor: 'pointer' }}>
            <input
              type="checkbox" className="checkbox"
              checked={active}
              onChange={() => {
                const next = active ? filters.categories.filter(x => x !== c.id) : [...filters.categories, c.id];
                onChange({ ...filters, categories: next });
              }}
            />
            <span style={{ fontSize: 14, color: 'var(--color-ink)', flex: 1 }}>{c.name}</span>
            <span style={{ fontSize: 12, color: 'var(--color-muted)' }}>{c.count}</span>
          </label>
        );
      })}
    </FilterSection>
  );

  const FormatSection = (
    <FilterSection title="Format">
      <Segmented
        options={['Any', 'Online', 'In-Person', 'Both']}
        value={filters.format}
        onChange={(v) => onChange({ ...filters, format: v })}
      />
    </FilterSection>
  );

  const LocationSection = (
    <FilterSection title="Location">
      <div style={{ position: 'relative' }}>
        <Icon name="map-pin" size={16} color="var(--color-muted)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
        <input
          className="input" placeholder="City or country"
          style={{ paddingLeft: 36 }}
          value={filters.location}
          onChange={(e) => onChange({ ...filters, location: e.target.value })}
        />
      </div>
    </FilterSection>
  );

  const RatingSection = (
    <FilterSection title="Rating">
      {[5, 4, 3].map(r => {
        const active = filters.minRating === r;
        return (
          <button
            key={r}
            onClick={() => onChange({ ...filters, minRating: active ? 0 : r })}
            style={{
              width: '100%', textAlign: 'left',
              padding: '8px 12px', borderRadius: 8,
              background: active ? 'var(--color-primary-50)' : 'transparent',
              border: '1px solid ' + (active ? 'var(--color-primary-300)' : 'transparent'),
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8,
              color: active ? 'var(--color-primary-700)' : 'var(--color-ink)',
              fontWeight: active ? 600 : 500, fontSize: 14,
              marginBottom: 4,
            }}
          >
            <StarRating value={r} size={13} />
            <span>{r}★ &amp; above</span>
          </button>
        );
      })}
    </FilterSection>
  );

  const AvailabilitySection = (
    <FilterSection title="Availability">
      {['Weekdays', 'Weekends', 'Evenings'].map(opt => {
        const active = filters.availability.includes(opt);
        return (
          <label key={opt} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0', cursor: 'pointer' }}>
            <input
              type="checkbox" className="checkbox"
              checked={active}
              onChange={() => {
                const next = active ? filters.availability.filter(x => x !== opt) : [...filters.availability, opt];
                onChange({ ...filters, availability: next });
              }}
            />
            <span style={{ fontSize: 14 }}>{opt}</span>
          </label>
        );
      })}
    </FilterSection>
  );

  return (
    <aside style={{
      width: mobile ? '100%' : 280,
      flexShrink: 0,
      background: mobile ? 'var(--color-surface)' : 'transparent',
      borderRadius: mobile ? '20px 20px 0 0' : 0,
      maxHeight: mobile ? '90vh' : 'auto',
      overflowY: mobile ? 'auto' : 'visible',
      padding: mobile ? 24 : 0,
    }}>
      {mobile && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontSize: 18, fontWeight: 700 }}>Filters</h3>
          <button onClick={onCloseMobile} className="btn btn-ghost btn-sm btn-icon"><Icon name="x" size={18} /></button>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div style={{ fontWeight: 700, fontSize: 15, fontFamily: 'var(--font-display)' }}>Refine</div>
        <button
          onClick={onReset}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-primary-600)', fontSize: 13, fontWeight: 600, padding: 0 }}
        >Reset all</button>
      </div>
      {CategorySection}
      {FormatSection}
      {LocationSection}
      {RatingSection}
      {AvailabilitySection}
      {mobile && (
        <button className="btn btn-primary" style={{ width: '100%', marginTop: 16 }} onClick={onCloseMobile}>
          Show {totalShown} listings
        </button>
      )}
    </aside>
  );
};

const FilterSection = ({ title, children }) => (
  <div style={{ paddingTop: 16, paddingBottom: 16, borderBottom: '1px solid var(--color-border)' }}>
    <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-muted)', marginBottom: 10 }}>{title}</div>
    {children}
  </div>
);

const Segmented = ({ options, value, onChange }) => (
  <div style={{
    display: 'grid', gridTemplateColumns: `repeat(${options.length}, 1fr)`,
    background: 'var(--color-surface-2)', borderRadius: 10, padding: 3, gap: 2,
  }}>
    {options.map(o => (
      <button
        key={o}
        onClick={() => onChange(o)}
        style={{
          padding: '8px 4px',
          border: 'none', borderRadius: 8,
          background: value === o ? 'var(--color-surface)' : 'transparent',
          fontSize: 13, fontWeight: 600,
          color: value === o ? 'var(--color-ink)' : 'var(--color-muted)',
          cursor: 'pointer', transition: 'all 0.15s',
          boxShadow: value === o ? 'var(--shadow-xs)' : 'none',
        }}
      >{o}</button>
    ))}
  </div>
);

const ActiveFilters = ({ filters, onChange }) => {
  const chips = [];
  filters.categories.forEach(c => {
    const cat = window.SF_DATA.findCategory(c);
    chips.push({ key: `cat-${c}`, label: cat.name, onClear: () => onChange({ ...filters, categories: filters.categories.filter(x => x !== c) }) });
  });
  if (filters.format !== 'Any') {
    chips.push({ key: 'fmt', label: filters.format, onClear: () => onChange({ ...filters, format: 'Any' }) });
  }
  if (filters.location) {
    chips.push({ key: 'loc', label: filters.location, onClear: () => onChange({ ...filters, location: '' }) });
  }
  if (filters.minRating) {
    chips.push({ key: 'rt', label: `${filters.minRating}★+`, onClear: () => onChange({ ...filters, minRating: 0 }) });
  }
  filters.availability.forEach(a => {
    chips.push({ key: `av-${a}`, label: a, onClear: () => onChange({ ...filters, availability: filters.availability.filter(x => x !== a) }) });
  });

  if (chips.length === 0) return null;

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
      {chips.map(c => (
        <button
          key={c.key}
          onClick={c.onClear}
          className="badge"
          style={{
            height: 28, padding: '0 6px 0 12px', gap: 4,
            background: 'var(--color-primary-50)', color: 'var(--color-primary-700)',
            border: 'none', cursor: 'pointer',
          }}
        >
          {c.label}
          <span style={{
            width: 18, height: 18, borderRadius: '50%', background: 'var(--color-primary-200)',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon name="x" size={11} strokeWidth={2.5} />
          </span>
        </button>
      ))}
    </div>
  );
};

const DEFAULT_FILTERS = {
  categories: [],
  format: 'Any',
  location: '',
  minRating: 0,
  availability: [],
};

const BrowsePage = ({ onNav }) => {
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [sort, setSort] = useState('Most Recent');
  const [mobileFilters, setMobileFilters] = useState(false);
  const [view, setView] = useState('grid');  // grid | list
  const [page, setPage] = useState(1);

  const filteredAll = useMemo(() => {
    let items = [...window.SF_DATA.listings];
    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter(l => {
        const u = window.SF_DATA.findUser(l.userId);
        return l.title.toLowerCase().includes(q)
          || (l.blurb || '').toLowerCase().includes(q)
          || u.name.toLowerCase().includes(q)
          || (l.looking || []).join(' ').toLowerCase().includes(q);
      });
    }
    if (filters.categories.length) items = items.filter(l => filters.categories.includes(l.category));
    if (filters.format !== 'Any')   items = items.filter(l => l.format === filters.format || l.format === 'Both');
    if (filters.location) items = items.filter(l => window.SF_DATA.findUser(l.userId).city.toLowerCase().includes(filters.location.toLowerCase()));
    if (filters.minRating) items = items.filter(l => window.SF_DATA.findUser(l.userId).rating >= filters.minRating);
    // Sort
    if (sort === 'Highest Rated') items.sort((a, b) => window.SF_DATA.findUser(b.userId).rating - window.SF_DATA.findUser(a.userId).rating);
    if (sort === 'Most Requested') items.sort((a, b) => window.SF_DATA.findUser(b.userId).reviews - window.SF_DATA.findUser(a.userId).reviews);
    return items;
  }, [search, filters, sort]);

  // For "148 total" feel: duplicate visually only in the count
  const totalAll = 148;
  const items = filteredAll;

  return (
    <div style={{ background: 'var(--color-bg)', minHeight: '100vh' }}>
      <PublicNavbar onNav={onNav} />

      <div className="container" style={{ paddingTop: 32, paddingBottom: 80 }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: 40, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 8 }}>Find your match</h1>
          <p style={{ color: 'var(--color-muted)', fontSize: 16 }}>Search 148 active skill listings from members across {window.SF_DATA.categories.length} categories.</p>
        </div>

        <div style={{ marginBottom: 24 }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search for a skill, language, or topic…" size="lg" />
        </div>

        <div style={{ display: 'flex', gap: 32, alignItems: 'flex-start' }} className="browse-layout">
          {/* Sidebar (desktop only) */}
          <div className="hide-mobile" style={{ width: 280, flexShrink: 0 }}>
            <FilterSidebar
              filters={filters}
              onChange={setFilters}
              onReset={() => setFilters(DEFAULT_FILTERS)}
              totalShown={items.length}
              totalAll={totalAll}
            />
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Toolbar */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              gap: 12, flexWrap: 'wrap', marginBottom: 12,
            }}>
              <div style={{ color: 'var(--color-muted)', fontSize: 14 }}>
                Showing <strong style={{ color: 'var(--color-ink)' }}>{items.length}</strong> of <strong style={{ color: 'var(--color-ink)' }}>{totalAll}</strong> listings
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button className="btn btn-secondary btn-sm show-mobile" onClick={() => setMobileFilters(true)}>
                  <Icon name="sliders-horizontal" size={14} /> Filters
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 13, color: 'var(--color-muted)' }}>Sort:</span>
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    style={{
                      height: 36, padding: '0 32px 0 12px', borderRadius: 8,
                      border: '1px solid var(--color-border-strong)',
                      background: 'var(--color-surface)', fontWeight: 600, fontSize: 13, cursor: 'pointer',
                      appearance: 'none',
                      backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%236B6A86' stroke-width='2'><path d='M4 6l4 4 4-4'/></svg>\")",
                      backgroundRepeat: 'no-repeat',
                      backgroundPosition: 'right 8px center',
                    }}
                  >
                    <option>Most Recent</option>
                    <option>Highest Rated</option>
                    <option>Most Requested</option>
                  </select>
                </div>
                <div style={{ display: 'flex', background: 'var(--color-surface-2)', borderRadius: 8, padding: 3 }} className="hide-mobile">
                  {[{ k: 'grid', i: 'layout-grid' }, { k: 'list', i: 'list' }].map(b => (
                    <button
                      key={b.k}
                      onClick={() => setView(b.k)}
                      style={{
                        width: 32, height: 30, border: 'none', borderRadius: 6,
                        background: view === b.k ? 'var(--color-surface)' : 'transparent', cursor: 'pointer',
                        boxShadow: view === b.k ? 'var(--shadow-xs)' : 'none',
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        color: view === b.k ? 'var(--color-ink)' : 'var(--color-muted)',
                      }}
                    ><Icon name={b.i} size={14} /></button>
                  ))}
                </div>
              </div>
            </div>

            <ActiveFilters filters={filters} onChange={setFilters} />

            {items.length === 0 ? (
              <EmptyState
                icon="search-x"
                title="No listings match those filters"
                body="Try widening your category or rating filters, or clear the search box and start fresh."
                action={<button className="btn btn-primary btn-sm" onClick={() => { setSearch(''); setFilters(DEFAULT_FILTERS); }}>Reset filters</button>}
              />
            ) : view === 'grid' ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
                {items.map(l => (
                  <SkillListingCard key={l.id} listing={l} onClick={() => onNav('detail', l.id)} />
                ))}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {items.map(l => <ListingRow key={l.id} listing={l} onClick={() => onNav('detail', l.id)} />)}
              </div>
            )}

            {/* Pagination */}
            {items.length > 0 && (
              <Pagination page={page} setPage={setPage} totalPages={7} />
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter sheet */}
      {mobileFilters && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 200,
          background: 'rgba(20,19,43,0.4)',
          display: 'flex', alignItems: 'flex-end',
        }} onClick={() => setMobileFilters(false)}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: '100%' }}>
            <FilterSidebar
              filters={filters}
              onChange={setFilters}
              onReset={() => setFilters(DEFAULT_FILTERS)}
              totalShown={items.length}
              totalAll={totalAll}
              mobile
              onCloseMobile={() => setMobileFilters(false)}
            />
          </div>
        </div>
      )}

      <FooterBlock />
    </div>
  );
};

const ListingRow = ({ listing, onClick }) => {
  const user = window.SF_DATA.findUser(listing.userId);
  return (
    <article className="card card-hover" onClick={onClick} style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 20 }}>
      <Avatar user={user} size={56} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
          <CategoryBadge category={listing.category} />
          <FormatBadge format={listing.format} />
        </div>
        <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 6 }}>{listing.title}</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--color-muted)' }}>
          <span style={{ fontWeight: 600, color: 'var(--color-ink)' }}>{user.name}</span>
          <span>·</span>
          <StarRating value={user.rating} size={12} />
          <span style={{ fontWeight: 600, color: 'var(--color-ink)' }}>{user.rating.toFixed(1)}</span>
          <span>·</span>
          <Icon name="map-pin" size={12} /><span>{user.city}</span>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }} className="hide-mobile">
        <div style={{ fontSize: 11, color: 'var(--color-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Wants</div>
        <div style={{ display: 'flex', gap: 4 }}>
          {listing.looking.slice(0, 2).map(t => (
            <span key={t} className="badge" style={{ background: 'var(--color-primary-50)', color: 'var(--color-primary-700)' }}>{t}</span>
          ))}
        </div>
      </div>
      <button className="btn btn-primary btn-sm" onClick={(e) => { e.stopPropagation(); onClick(); }}>
        Request <Icon name="arrow-right" size={14} />
      </button>
    </article>
  );
};

const Pagination = ({ page, setPage, totalPages }) => (
  <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 32 }}>
    <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}>
      <Icon name="chevron-left" size={16} />
    </button>
    {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
      <button
        key={p}
        onClick={() => setPage(p)}
        style={{
          width: 36, height: 36, borderRadius: 8,
          border: page === p ? 'none' : '1px solid var(--color-border-strong)',
          background: page === p ? 'var(--color-ink)' : 'var(--color-surface)',
          color: page === p ? 'var(--color-bg)' : 'var(--color-ink)',
          fontWeight: 600, fontSize: 14, cursor: 'pointer',
          fontFamily: 'var(--font-display)',
        }}
      >{p}</button>
    ))}
    <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages}>
      <Icon name="chevron-right" size={16} />
    </button>
  </div>
);

window.BrowsePage = BrowsePage;
