// SkillForge shared components
const { useState, useEffect, useRef, useMemo, useCallback } = React;

// ============ Lucide icon helper ============
// Loads Lucide and exposes <Icon name="..." /> – falls back to a square placeholder if not yet loaded.
const Icon = ({ name, size = 18, color, strokeWidth = 2, style, className }) => {
  const ref = useRef(null);
  useEffect(() => {
    if (window.lucide && ref.current) {
      ref.current.innerHTML = '';
      const el = document.createElement('i');
      el.setAttribute('data-lucide', name);
      el.setAttribute('width', String(size));
      el.setAttribute('height', String(size));
      el.setAttribute('stroke-width', String(strokeWidth));
      ref.current.appendChild(el);
      window.lucide.createIcons({ icons: window.lucide.icons, attrs: { width: size, height: size, 'stroke-width': strokeWidth } });
    }
  }, [name, size, strokeWidth]);
  return <span ref={ref} className={className} style={{ display: 'inline-flex', alignItems: 'center', color, ...style }} />;
};

// ============ Logo ============
const Logo = ({ size = 28, color, showWord = true, white = false }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
    <span style={{
      width: size, height: size, borderRadius: 8,
      background: 'var(--gradient-primary)',
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: '0 4px 12px -2px rgba(110,69,242,0.35)',
      flexShrink: 0,
    }}>
      <Icon name="zap" size={size * 0.62} color="white" strokeWidth={2.5} />
    </span>
    {showWord && (
      <span style={{
        fontFamily: 'var(--font-display)',
        fontWeight: 800, fontSize: size * 0.72,
        letterSpacing: '-0.025em',
        color: white ? 'white' : 'var(--color-ink)',
        lineHeight: 1,
      }}>SkillForge</span>
    )}
  </div>
);

// ============ Avatar ============
const Avatar = ({ user, size = 40, ring = false }) => (
  <span
    className="avatar"
    title={user.name}
    style={{
      width: size, height: size, fontSize: size * 0.38,
      background: user.color,
      boxShadow: ring ? '0 0 0 3px white, 0 0 0 5px var(--color-primary-200)' : 'none',
    }}
  >{user.initials}</span>
);

// ============ Star rating ============
const StarRating = ({ value, size = 14, showValue = false, interactive = false, onChange }) => {
  const stars = [1, 2, 3, 4, 5];
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
      {stars.map(s => {
        const filled = s <= Math.round(value);
        return (
          <button
            key={s}
            disabled={!interactive}
            onClick={() => interactive && onChange?.(s)}
            style={{
              background: 'transparent', border: 'none', padding: 0,
              cursor: interactive ? 'pointer' : 'default',
              color: filled ? '#F5B528' : '#E5E1D8',
              display: 'inline-flex', lineHeight: 0,
            }}
            aria-label={`${s} star`}
          >
            <Icon name="star" size={size} style={{ fill: filled ? '#F5B528' : 'transparent' }} />
          </button>
        );
      })}
      {showValue && (
        <span style={{ marginLeft: 4, fontSize: 13, fontWeight: 600, color: 'var(--color-ink)' }}>
          {value.toFixed(1)}
        </span>
      )}
    </span>
  );
};

// ============ Status badge ============
const STATUS_LABEL = { pending: 'Pending', accepted: 'Accepted', completed: 'Completed', rejected: 'Rejected' };
const STATUS_ICON  = { pending: 'clock', accepted: 'check', completed: 'check-check', rejected: 'x' };
const StatusBadge = ({ status, size = 'md' }) => (
  <span className={`badge ${size === 'lg' ? 'badge-lg' : ''} status-${status}`}>
    <Icon name={STATUS_ICON[status]} size={12} strokeWidth={2.5} />
    {STATUS_LABEL[status]}
  </span>
);

// ============ Category badge ============
const CATEGORY_ICON = {
  tech: 'code-2', language: 'languages', creative: 'palette', music: 'music-2',
  fitness: 'heart-pulse', cooking: 'chef-hat', business: 'briefcase', academic: 'graduation-cap',
};
const CategoryBadge = ({ category, size = 'md' }) => {
  const cat = window.SF_DATA.findCategory(category);
  if (!cat) return null;
  return (
    <span className={`badge ${size === 'lg' ? 'badge-lg' : ''} ${cat.tone}`}>
      <Icon name={CATEGORY_ICON[category]} size={12} strokeWidth={2.5} />
      {cat.name}
    </span>
  );
};

// ============ Format badge ============
const FormatBadge = ({ format }) => {
  const icon = format === 'Online' ? 'wifi' : format === 'In-Person' ? 'map-pin' : 'shuffle';
  return (
    <span className="badge" style={{ background: 'var(--color-surface-2)', color: 'var(--color-ink-2)' }}>
      <Icon name={icon} size={12} strokeWidth={2.5} />
      {format}
    </span>
  );
};

// ============ Search bar ============
const SearchBar = ({ value, onChange, placeholder = 'Search for a skill…', onSubmit, autoFocus, size = 'md' }) => {
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onSubmit?.(value); }}
      style={{
        display: 'flex', alignItems: 'center', gap: 8,
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border-strong)',
        borderRadius: 12,
        padding: size === 'lg' ? '8px 8px 8px 18px' : '6px 6px 6px 14px',
        height: size === 'lg' ? 60 : 48,
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      <Icon name="search" size={size === 'lg' ? 22 : 18} color="var(--color-muted)" />
      <input
        autoFocus={autoFocus}
        value={value || ''}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        style={{
          flex: 1, border: 'none', outline: 'none', background: 'transparent',
          fontSize: size === 'lg' ? 17 : 15, color: 'var(--color-ink)', minWidth: 0,
        }}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange?.('')}
          style={{
            background: 'transparent', border: 'none', padding: 6, cursor: 'pointer',
            color: 'var(--color-muted)', display: 'inline-flex',
          }}
          aria-label="Clear"
        >
          <Icon name="x" size={16} />
        </button>
      )}
      <button type="submit" className={`btn btn-primary ${size === 'lg' ? '' : 'btn-sm'}`}>
        Search
      </button>
    </form>
  );
};

// ============ Skill listing card ============
const SkillListingCard = ({ listing, onClick, compact = false, onRequest }) => {
  const user = window.SF_DATA.findUser(listing.userId);
  return (
    <article
      className="card card-hover"
      onClick={onClick}
      style={{ padding: compact ? 16 : 20, display: 'flex', flexDirection: 'column', gap: 14, height: '100%' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <CategoryBadge category={listing.category} />
        <FormatBadge format={listing.format} />
      </div>

      <h3 style={{
        fontSize: compact ? 16 : 18, fontWeight: 700, lineHeight: 1.3, color: 'var(--color-ink)',
        display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
      }}>
        {listing.title}
      </h3>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Avatar user={user} size={36} />
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--color-ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--color-muted)' }}>
            <StarRating value={user.rating} size={12} />
            <span style={{ fontWeight: 600, color: 'var(--color-ink)' }}>{user.rating.toFixed(1)}</span>
            <span>·</span>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.city}</span>
          </div>
        </div>
      </div>

      <div style={{ borderTop: '1px dashed var(--color-border)', paddingTop: 12, marginTop: 'auto' }}>
        <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--color-muted)', marginBottom: 6 }}>Looking for</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {listing.looking.map(t => (
            <span key={t} className="badge" style={{ background: 'var(--color-primary-50)', color: 'var(--color-primary-700)' }}>
              {t}
            </span>
          ))}
        </div>
      </div>

      <button
        className="btn btn-primary btn-sm"
        style={{ width: '100%' }}
        onClick={(e) => { e.stopPropagation(); onRequest ? onRequest(listing) : onClick?.(); }}
      >
        Request exchange
        <Icon name="arrow-right" size={14} />
      </button>
    </article>
  );
};

// ============ Stats card ============
const StatsCard = ({ icon, label, value, trend, tone = 'primary' }) => {
  const toneMap = {
    primary:   { bg: 'var(--color-primary-50)',   fg: 'var(--color-primary-700)' },
    coral:     { bg: 'var(--color-secondary-50)', fg: 'var(--color-secondary-700)' },
    mint:      { bg: 'var(--color-success-bg)',   fg: '#0B7A57' },
    amber:     { bg: 'var(--color-warning-bg)',   fg: '#8A5A0A' },
    blue:      { bg: 'var(--color-info-bg)',      fg: '#1B4FBF' },
  };
  const t = toneMap[tone] || toneMap.primary;
  return (
    <div className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{
          width: 36, height: 36, borderRadius: 10,
          background: t.bg, color: t.fg,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon name={icon} size={18} />
        </span>
        {trend != null && (
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 2,
            fontSize: 12, fontWeight: 600,
            color: trend >= 0 ? 'var(--color-success)' : 'var(--color-error)',
          }}>
            <Icon name={trend >= 0 ? 'trending-up' : 'trending-down'} size={12} />
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <div>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28, color: 'var(--color-ink)', letterSpacing: '-0.02em', lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 13, color: 'var(--color-muted)', marginTop: 4 }}>{label}</div>
      </div>
    </div>
  );
};

// ============ User profile mini ============
const UserProfileMini = ({ user, size = 'md' }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
    <Avatar user={user} size={size === 'sm' ? 28 : 36} />
    <div style={{ minWidth: 0 }}>
      <div style={{ fontWeight: 600, fontSize: size === 'sm' ? 13 : 14, color: 'var(--color-ink)' }}>{user.name}</div>
      <div style={{ fontSize: 11, color: 'var(--color-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
        <Icon name="star" size={11} style={{ color: '#F5B528', fill: '#F5B528' }} />
        <span style={{ fontWeight: 600, color: 'var(--color-ink)' }}>{user.rating.toFixed(1)}</span>
        <span>·</span>
        <span>{user.city}</span>
      </div>
    </div>
  </div>
);

// ============ Empty state ============
const EmptyState = ({ icon = 'search-x', title, body, action }) => (
  <div style={{
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12,
    padding: 48, textAlign: 'center',
    background: 'var(--color-surface)',
    border: '1px dashed var(--color-border-strong)',
    borderRadius: 16,
  }}>
    <span style={{
      width: 64, height: 64, borderRadius: 16,
      background: 'var(--gradient-soft)',
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      color: 'var(--color-primary-600)',
    }}>
      <Icon name={icon} size={28} />
    </span>
    <h3 style={{ fontSize: 18, fontWeight: 700 }}>{title}</h3>
    <p style={{ color: 'var(--color-muted)', maxWidth: 340, margin: 0 }}>{body}</p>
    {action}
  </div>
);

// Expose globally
Object.assign(window, {
  Icon, Logo, Avatar, StarRating, StatusBadge, CategoryBadge, FormatBadge,
  SearchBar, SkillListingCard, StatsCard, UserProfileMini, EmptyState,
  CATEGORY_ICON,
});

// ============ Theme system ============
const THEME_KEY = 'sf-theme';
const getInitialTheme = () => {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch (e) {}
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
  return 'light';
};

const ThemeContext = React.createContext({ theme: 'light', setTheme: () => {} });

const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(getInitialTheme);
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
  }, [theme]);
  const value = useMemo(() => ({ theme, setTheme, toggle: () => setTheme(t => t === 'dark' ? 'light' : 'dark') }), [theme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

const useTheme = () => React.useContext(ThemeContext);

const ThemeToggle = ({ variant = 'app' }) => {
  const { theme, toggle } = useTheme();
  const isDark = theme === 'dark';
  return (
    <button
      onClick={toggle}
      className={`theme-toggle ${variant === 'pub' ? 'theme-toggle-pub' : ''} ${isDark ? 'is-dark' : ''}`}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      <span className="icon-bg">
        <Icon name="sun" size={12} />
        <Icon name="moon" size={12} />
      </span>
      <span className="knob">
        <Icon name={isDark ? 'moon' : 'sun'} size={12} strokeWidth={2.5} />
      </span>
    </button>
  );
};

// ============ Reveal-on-scroll hook ============
// Adds .in-view to the ref'd element when it enters viewport.
const useReveal = (options = {}) => {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    // Skip if already in view at mount
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      node.classList.add('in-view');
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in-view');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px', ...options });
    io.observe(node);
    return () => io.disconnect();
  }, []);
  return ref;
};

// Convenient wrapper: <Reveal as="section" delay={1}>...</Reveal>
const Reveal = ({ as: Tag = 'div', delay, className = '', children, stagger = false, ...rest }) => {
  const ref = useReveal();
  const cls = [
    stagger ? 'stagger' : 'reveal',
    delay ? `reveal-delay-${delay}` : '',
    className,
  ].filter(Boolean).join(' ');
  return <Tag ref={ref} className={cls} {...rest}>{children}</Tag>;
};

Object.assign(window, { ThemeProvider, ThemeToggle, useTheme, useReveal, Reveal });
