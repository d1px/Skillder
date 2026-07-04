// SkillForge — Landing page (logged-out)
const PublicNavbar = ({ onNav, current }) => {
  const links = ['How it Works', 'Browse Skills', 'Community'];
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <header className={scrolled ? 'nav-blur' : ''} style={{
      position: 'sticky', top: 44, zIndex: 50,
      borderBottom: scrolled ? '1px solid var(--color-border)' : '1px solid transparent',
      transition: 'all 0.3s ease',
      background: scrolled ? undefined : 'transparent',
    }}>
      <div className="container" style={{ height: 72, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
        <Logo size={32} />
        <nav style={{ display: 'flex', gap: 4 }} className="hide-mobile">
          {links.map(l => (
            <button
              key={l}
              onClick={() => l === 'Browse Skills' && onNav('browse')}
              className="nav-link"
            >
              {l}
            </button>
          ))}
        </nav>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <ThemeToggle variant="pub" />
          <button className="btn btn-ghost btn-sm" onClick={() => onNav('auth')}>Log in</button>
          <button className="btn btn-primary btn-sm" onClick={() => onNav('auth')}>
            Get started
            <Icon name="arrow-right" size={14} />
          </button>
        </div>
      </div>
    </header>
  );
};

const FloatingSkillBadge = ({ children, style, delay = 0, rotate = 0, tone = 'default' }) => {
  const tones = {
    default:  { bg: 'var(--color-surface)', color: 'var(--color-ink)', border: '1px solid var(--color-border-strong)' },
    primary:  { bg: 'var(--color-primary-50)', color: 'var(--color-primary-700)', border: '1px solid var(--color-primary-200)' },
    coral:    { bg: 'var(--color-secondary-50)', color: 'var(--color-secondary-700)', border: '1px solid var(--color-secondary-200)' },
    mint:     { bg: 'var(--color-success-bg)', color: 'var(--color-success)', border: '1px solid var(--color-accent-500)' },
  };
  const t = tones[tone];
  return (
    <div
      className="float"
      style={{
        position: 'absolute', padding: '10px 16px', borderRadius: 999, fontWeight: 700, fontSize: 14,
        fontFamily: 'var(--font-display)', boxShadow: 'var(--shadow-md)',
        background: t.bg, color: t.color, border: t.border,
        whiteSpace: 'nowrap',
        '--d': `${delay}s`, '--r': `${rotate}deg`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const HeroVisual = () => {
  // Two skill cards exchanged via a swap glyph
  return (
    <div style={{ position: 'relative', height: 520, width: '100%' }}>
      {/* Background blob */}
      <div style={{
        position: 'absolute', inset: '-20px', borderRadius: 32,
        backgroundImage: 'var(--gradient-mesh)',
        filter: 'blur(60px)',
        opacity: 0.4,
        zIndex: 0,
      }} />

      {/* Left card — React offer */}
      <div className="card" style={{
        position: 'absolute', left: '4%', top: '12%', width: 260, padding: 18,
        zIndex: 3,
        transform: 'rotate(-5deg)',
        boxShadow: 'var(--shadow-lg)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <CategoryBadge category="tech" />
        </div>
        <div style={{ fontWeight: 700, fontSize: 16, lineHeight: 1.3, marginBottom: 14 }}>
          React &amp; TypeScript mentoring
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Avatar user={window.SF_DATA.users[0]} size={32} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 600 }}>Maya · London</div>
            <StarRating value={4.9} size={11} showValue />
          </div>
        </div>
      </div>

      {/* Right card — Spanish offer */}
      <div className="card" style={{
        position: 'absolute', right: '4%', bottom: '14%', width: 260, padding: 18,
        zIndex: 3,
        transform: 'rotate(5deg)',
        boxShadow: 'var(--shadow-lg)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <CategoryBadge category="language" />
        </div>
        <div style={{ fontWeight: 700, fontSize: 16, lineHeight: 1.3, marginBottom: 14 }}>
          Spanish conversation, native speaker
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Avatar user={window.SF_DATA.users[1]} size={32} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 600 }}>Diego · Madrid</div>
            <StarRating value={4.8} size={11} showValue />
          </div>
        </div>
      </div>

      {/* Swap glyph in middle */}
      <div className="swap-rotate" style={{
        position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
        width: 72, height: 72, borderRadius: 24,
        background: 'var(--gradient-primary)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: 'white', boxShadow: 'var(--shadow-glow)',
        zIndex: 5,
      }}>
        <Icon name="repeat" size={32} strokeWidth={2.5} color="white" />
      </div>

      {/* Floating chips */}
      <FloatingSkillBadge tone="primary"  style={{ top:   '6%', left:  '38%' }} delay={0.0} rotate={-3}><Icon name="camera"    size={14} /> Photography</FloatingSkillBadge>
      <FloatingSkillBadge tone="coral"    style={{ top:  '32%', right: '32%' }} delay={1.0} rotate={4}><Icon name="code-2"     size={14} /> Python</FloatingSkillBadge>
      <FloatingSkillBadge tone="mint"     style={{ bottom:'42%', left:  '22%' }} delay={2.0} rotate={-2}><Icon name="guitar"    size={14} /> Guitar</FloatingSkillBadge>
      <FloatingSkillBadge tone="default"  style={{ bottom: '8%', right: '28%' }} delay={0.6} rotate={3}><Icon name="languages" size={14} /> French</FloatingSkillBadge>
      <FloatingSkillBadge tone="primary"  style={{ top:  '60%', left:   '4%' }} delay={1.5} rotate={-6}><Icon name="heart-pulse" size={14} /> Yoga</FloatingSkillBadge>
      <FloatingSkillBadge tone="coral"    style={{ top:   '4%', right: '6%'  }} delay={2.2} rotate={6}><Icon name="palette"   size={14} /> Figma</FloatingSkillBadge>
    </div>
  );
};

const HowItWorks = () => {
  const steps = [
    { n: 1, icon: 'user-round-plus', title: 'Build your profile', body: 'List the skills you can teach and the ones you want to learn. We auto-suggest from 60+ topics.' },
    { n: 2, icon: 'sparkles',        title: 'Find your match',    body: 'Browse listings, filter by category, format, and city — or let our matcher surface people who already want what you offer.' },
    { n: 3, icon: 'repeat',          title: 'Exchange & grow',    body: 'Meet in person or hop on a call. Trade sessions one for one. Rate each other and unlock new matches.' },
  ];
  return (
    <section className="container" style={{ padding: '96px 24px' }}>
      <div style={{ textAlign: 'center', marginBottom: 48 }}>
        <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-primary-600)', marginBottom: 10 }}>How it works</div>
        <h2 style={{ fontSize: 44, fontWeight: 800, letterSpacing: '-0.03em', maxWidth: 640, margin: '0 auto' }}>
          Three steps. <span className="text-gradient">No money.</span>
        </h2>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, position: 'relative' }}>
        {/* Connecting line */}
        <div style={{
          position: 'absolute', top: 36, left: '12%', right: '12%', height: 2,
          background: 'repeating-linear-gradient(90deg, var(--color-primary-300) 0 8px, transparent 8px 14px)',
          zIndex: 0,
        }} className="hide-mobile" />
        <Reveal stagger className="stagger" style={{ display: 'contents' }}>
        {steps.map((s, i) => (
          <div key={s.n} className="card" style={{ padding: 28, position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{
                width: 56, height: 56, borderRadius: 16,
                background: 'var(--gradient-primary)', color: 'white',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: 'var(--shadow-glow)',
              }}>
                <Icon name={s.icon} size={26} strokeWidth={2.2} color="white" />
              </span>
              <div style={{
                fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 56,
                color: 'var(--color-primary-100)', letterSpacing: '-0.04em', lineHeight: 1,
                marginLeft: 'auto',
              }}>0{s.n}</div>
            </div>
            <h3 style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.02em' }}>{s.title}</h3>
            <p style={{ color: 'var(--color-muted)', lineHeight: 1.5, margin: 0 }}>{s.body}</p>
          </div>
        ))}
        </Reveal>
      </div>
    </section>
  );
};

const FeaturedListings = ({ onSelect }) => {
  const featured = window.SF_DATA.listings.slice(0, 6);
  return (
    <section style={{ background: 'var(--color-surface-2)', padding: '96px 0', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
      <div className="container">
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 32, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-primary-600)', marginBottom: 10 }}>Live now</div>
            <h2 style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-0.025em', maxWidth: 600 }}>Popular skills being exchanged right now</h2>
          </div>
          <button className="btn btn-secondary" onClick={() => onSelect('browse')}>
            See all 148 listings <Icon name="arrow-right" size={14} />
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          <Reveal stagger style={{ display: 'contents' }}>
          {featured.map(l => (
            <SkillListingCard key={l.id} listing={l} onClick={() => onSelect('detail', l.id)} />
          ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
};

const CategoriesGrid = ({ onSelect }) => {
  const cats = window.SF_DATA.categories;
  return (
    <section className="container" style={{ padding: '96px 24px' }}>
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-primary-600)', marginBottom: 10 }}>Categories</div>
        <h2 style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-0.025em' }}>Explore by category</h2>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
        <Reveal stagger style={{ display: 'contents' }}>
        {cats.map(c => (
          <button
            key={c.id}
            className="card card-hover"
            onClick={() => onSelect('browse')}
            style={{
              padding: 20, textAlign: 'left', background: 'var(--color-surface)',
              border: '1px solid var(--color-border)', cursor: 'pointer',
              display: 'flex', flexDirection: 'column', gap: 12,
            }}
          >
            <span className={`badge badge-lg ${c.tone}`} style={{ alignSelf: 'flex-start' }}>
              <Icon name={CATEGORY_ICON[c.id]} size={14} strokeWidth={2.5} />
              {c.name}
            </span>
            <div style={{ color: 'var(--color-muted)', fontSize: 14, lineHeight: 1.4 }}>{c.blurb}</div>
            <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-ink)', whiteSpace: 'nowrap' }}>{c.count} listings</span>
              <Icon name="arrow-up-right" size={16} color="var(--color-muted)" />
            </div>
          </button>
        ))}
        </Reveal>
      </div>
    </section>
  );
};

const Testimonials = () => {
  const items = window.SF_DATA.testimonials;
  return (
    <section style={{ padding: '96px 0', background: 'var(--color-surface-2)', borderTop: '1px solid var(--color-border)' }}>
      <div className="container">
        <div style={{ marginBottom: 40, textAlign: 'center' }}>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-primary-600)', marginBottom: 10 }}>Community</div>
          <h2 style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-0.025em' }}>Members trading skills, not money</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          <Reveal stagger style={{ display: 'contents' }}>
          {items.map((t, i) => {
            const u = window.SF_DATA.findUser(t.userId);
            return (
              <figure key={i} className="card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 18, margin: 0 }}>
                <Icon name="quote" size={22} color="var(--color-primary-400)" />
                <blockquote style={{ margin: 0, fontSize: 17, lineHeight: 1.5, color: 'var(--color-ink)', fontFamily: 'var(--font-display)', fontWeight: 500 }}>
                  {t.text}
                </blockquote>
                <figcaption style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 'auto' }}>
                  <UserProfileMini user={u} />
                  <StarRating value={t.rating} size={14} />
                </figcaption>
              </figure>
            );
          })}
          </Reveal>
        </div>
      </div>
    </section>
  );
};

const StatsBanner = () => {
  const stats = [
    { value: '2,400+', label: 'Skills listed' },
    { value: '890+',   label: 'Exchanges completed' },
    { value: '1,200+', label: 'Members' },
    { value: '50+',    label: 'Countries' },
  ];
  return (
    <section style={{ padding: '64px 0' }}>
      <div className="container">
        <div style={{
          background: 'var(--color-ink)', borderRadius: 28, padding: '56px 40px',
          backgroundImage: 'var(--gradient-mesh)',
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 24 }}>
            <Reveal stagger style={{ display: 'contents' }}>
            {stats.map(s => (
              <div key={s.label} style={{ color: 'white' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 56, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1 }}>{s.value}</div>
                <div style={{ marginTop: 8, fontSize: 14, color: 'rgba(255,255,255,0.75)', fontWeight: 500 }}>{s.label}</div>
              </div>
            ))}
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};

const FooterBlock = () => (
  <footer style={{ background: 'var(--color-ink)', color: 'rgba(255,255,255,0.8)', padding: '64px 0 32px', marginTop: 0 }}>
    <div className="container">
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: 40, marginBottom: 40, alignItems: 'flex-start' }} className="footer-grid">
        <div>
          <Logo size={32} white />
          <p style={{ marginTop: 16, maxWidth: 280, color: 'rgba(255,255,255,0.65)', lineHeight: 1.5 }}>
            Teach what you know. Learn what you want. A peer-to-peer marketplace where the currency is what you can do.
          </p>
          <div style={{ marginTop: 20, display: 'flex', gap: 8 }}>
            {['twitter','instagram','linkedin','github'].map(s => (
              <a key={s} href="#" style={{
                width: 36, height: 36, borderRadius: 10,
                background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.8)',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                textDecoration: 'none',
              }}><Icon name={s} size={16} /></a>
            ))}
          </div>
        </div>
        <div>
          <div style={{ fontWeight: 700, color: 'white', marginBottom: 14, fontSize: 14 }}>Product</div>
          {['Browse Skills','How it Works','Pricing','Mobile app'].map(l => (
            <div key={l} style={{ marginBottom: 8, fontSize: 14 }}><a href="#" style={{ color: 'rgba(255,255,255,0.65)', textDecoration: 'none' }}>{l}</a></div>
          ))}
        </div>
        <div>
          <div style={{ fontWeight: 700, color: 'white', marginBottom: 14, fontSize: 14 }}>Company</div>
          {['About','Blog','Careers','Press'].map(l => (
            <div key={l} style={{ marginBottom: 8, fontSize: 14 }}><a href="#" style={{ color: 'rgba(255,255,255,0.65)', textDecoration: 'none' }}>{l}</a></div>
          ))}
        </div>
        <div>
          <div style={{ fontWeight: 700, color: 'white', marginBottom: 14, fontSize: 14 }}>Legal</div>
          {['FAQ','Privacy Policy','Terms of Service','Contact'].map(l => (
            <div key={l} style={{ marginBottom: 8, fontSize: 14 }}><a href="#" style={{ color: 'rgba(255,255,255,0.65)', textDecoration: 'none' }}>{l}</a></div>
          ))}
        </div>
      </div>
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)' }}>© 2026 SkillForge. Built with passion.</div>
        <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)' }}>Made in London · Berlin · Madrid</div>
      </div>
    </div>
  </footer>
);

const LandingPage = ({ onNav }) => {
  return (
    <div>
      <PublicNavbar onNav={onNav} />

      {/* HERO */}
      <section style={{ position: 'relative', overflow: 'hidden' }}>
        <div className="container" style={{ paddingTop: 48, paddingBottom: 48 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.05fr 1fr', gap: 48, alignItems: 'center' }} className="hero-grid">
            <div className="fade-up">
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                padding: '6px 14px 6px 8px',
                background: 'var(--color-surface)', border: '1px solid var(--color-border-strong)',
                borderRadius: 999, marginBottom: 24,
                boxShadow: 'var(--shadow-xs)',
              }}>
                <span style={{
                  background: 'var(--gradient-primary)', color: 'white',
                  padding: '4px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700, letterSpacing: '0.04em',
                  fontFamily: 'var(--font-display)',
                }}>NEW</span>
                <span style={{ fontSize: 13, fontWeight: 600 }}>One-for-one barter, no payments ever</span>
              </div>
              <h1 style={{
                fontFamily: 'var(--font-display)', fontSize: 'clamp(44px, 6.5vw, 76px)',
                fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 1.02,
                marginBottom: 20,
              }}>
                Trade skills.<br />
                <span className="text-gradient">Grow together.</span>
              </h1>
              <p style={{
                fontSize: 'clamp(17px, 1.4vw, 20px)',
                color: 'var(--color-muted)', lineHeight: 1.5, maxWidth: 540, marginBottom: 32,
              }}>
                Teach what you know. Learn what you want. No money needed — just an even swap between two people who want to grow.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <button className="btn btn-primary btn-lg" onClick={() => onNav('auth')}>
                  Start exchanging skills <Icon name="arrow-right" size={16} />
                </button>
                <button className="btn btn-secondary btn-lg" onClick={() => onNav('browse')}>
                  Browse listings
                </button>
              </div>
              <div style={{ marginTop: 28, display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  {window.SF_DATA.users.slice(0, 5).map((u, i) => (
                    <div key={u.id} style={{ marginLeft: i === 0 ? 0 : -10 }}><Avatar user={u} size={32} ring /></div>
                  ))}
                </div>
                <div style={{ fontSize: 13, color: 'var(--color-muted)' }}>
                  <strong style={{ color: 'var(--color-ink)' }}>1,200+ members</strong> already swapping
                </div>
              </div>
            </div>
            <div className="fade-up" style={{ animationDelay: '0.1s' }}>
              <HeroVisual />
            </div>
          </div>
        </div>
      </section>

      <HowItWorks />
      <FeaturedListings onSelect={onNav} />
      <CategoriesGrid onSelect={onNav} />
      <Testimonials />
      <StatsBanner />
      <FooterBlock />
    </div>
  );
};

window.LandingPage = LandingPage;
window.PublicNavbar = PublicNavbar;
window.FooterBlock = FooterBlock;
