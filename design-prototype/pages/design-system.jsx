// SkillForge — Design System reference page
const DesignSystemPage = () => {
  const swatches = [
    { name: 'Primary 500', value: '#6E45F2', token: '--color-primary-500' },
    { name: 'Primary 700', value: '#4621B8', token: '--color-primary-700' },
    { name: 'Secondary 500', value: '#FB5E40', token: '--color-secondary-500' },
    { name: 'Mint 500', value: '#14B987', token: '--color-accent-500' },
    { name: 'Ink', value: '#14132B', token: '--color-ink' },
    { name: 'Muted', value: '#6B6A86', token: '--color-muted' },
    { name: 'Background', value: '#FAF9F7', token: '--color-bg' },
    { name: 'Surface', value: '#FFFFFF', token: '--color-surface' },
    { name: 'Success', value: '#14B987', token: '--color-success' },
    { name: 'Warning', value: '#E49B17', token: '--color-warning' },
    { name: 'Error',   value: '#E5484D', token: '--color-error'   },
    { name: 'Info',    value: '#3B82F6', token: '--color-info'    },
  ];

  const sizes = [
    { px: 64, weight: 800, sample: 'Trade Skills.' },
    { px: 48, weight: 700, sample: 'Grow Together.' },
    { px: 32, weight: 700, sample: 'How it works' },
    { px: 24, weight: 600, sample: 'Featured listings' },
    { px: 18, weight: 600, sample: 'Subheading text' },
    { px: 16, weight: 400, sample: 'Body — the quick brown fox.' },
    { px: 14, weight: 500, sample: 'Label / metadata' },
    { px: 12, weight: 600, sample: 'CAPTION · OVERLINE' },
  ];

  const Section = ({ title, kicker, children }) => (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 20, marginBottom: 56 }}>
      <header>
        {kicker && <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-primary-600)', marginBottom: 6 }}>{kicker}</div>}
        <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.025em' }}>{title}</h2>
      </header>
      {children}
    </section>
  );

  return (
    <div className="container" style={{ padding: '40px 24px 80px' }}>
      <header style={{ marginBottom: 40 }}>
        <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-primary-600)', marginBottom: 8 }}>SkillForge / Foundations</div>
        <h1 style={{ fontSize: 48, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 12 }}>The Design System</h1>
        <p style={{ fontSize: 18, color: 'var(--color-muted)', maxWidth: 640, lineHeight: 1.5 }}>
          A bold violet × coral palette, Plus Jakarta Sans for display, Inter for body, and a tight set of components that show up on every page.
        </p>
      </header>

      <Section title="Colour" kicker="01 — Tokens">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 14 }}>
          {swatches.map(s => (
            <div key={s.token} className="card" style={{ overflow: 'hidden' }}>
              <div style={{ height: 80, background: s.value }} />
              <div style={{ padding: 12 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{s.name}</div>
                <div style={{ fontSize: 12, color: 'var(--color-muted)', fontFamily: 'ui-monospace, monospace', marginTop: 2 }}>{s.value}</div>
                <div style={{ fontSize: 11, color: 'var(--color-muted-2)', fontFamily: 'ui-monospace, monospace', marginTop: 2 }}>{s.token}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 24, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ height: 100, background: 'var(--gradient-primary)' }} />
            <div style={{ padding: 12 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>Signature gradient</div>
              <div style={{ fontSize: 12, color: 'var(--color-muted)', fontFamily: 'ui-monospace, monospace', marginTop: 2 }}>--gradient-primary</div>
            </div>
          </div>
          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ height: 100, background: 'var(--gradient-soft)' }} />
            <div style={{ padding: 12 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>Soft tint</div>
              <div style={{ fontSize: 12, color: 'var(--color-muted)', fontFamily: 'ui-monospace, monospace', marginTop: 2 }}>--gradient-soft</div>
            </div>
          </div>
          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ height: 100, background: 'var(--color-ink)', backgroundImage: 'var(--gradient-mesh)' }} />
            <div style={{ padding: 12 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>Mesh (hero ink)</div>
              <div style={{ fontSize: 12, color: 'var(--color-muted)', fontFamily: 'ui-monospace, monospace', marginTop: 2 }}>--gradient-mesh on ink</div>
            </div>
          </div>
        </div>
      </Section>

      <Section title="Typography" kicker="02 — Scale">
        <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {sizes.map(s => (
            <div key={s.px} style={{ display: 'grid', gridTemplateColumns: '90px 1fr', alignItems: 'baseline', gap: 24, paddingBottom: 12, borderBottom: '1px solid var(--color-border)' }}>
              <div style={{ fontSize: 12, color: 'var(--color-muted)', fontFamily: 'ui-monospace, monospace' }}>{s.px}px · {s.weight}</div>
              <div style={{
                fontFamily: s.px >= 24 ? 'var(--font-display)' : 'var(--font-body)',
                fontSize: s.px, fontWeight: s.weight, lineHeight: 1.1, letterSpacing: s.px >= 24 ? '-0.025em' : 0,
              }}>{s.sample}</div>
            </div>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14, marginTop: 16 }}>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ fontSize: 12, color: 'var(--color-muted)', fontWeight: 600 }}>Display</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800, letterSpacing: '-0.03em' }}>Plus Jakarta Sans</div>
            <div style={{ fontSize: 13, color: 'var(--color-muted)', marginTop: 6 }}>400 / 500 / 600 / 700 / 800</div>
          </div>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ fontSize: 12, color: 'var(--color-muted)', fontWeight: 600 }}>Body</div>
            <div style={{ fontFamily: 'var(--font-body)', fontSize: 28, fontWeight: 500 }}>Inter</div>
            <div style={{ fontSize: 13, color: 'var(--color-muted)', marginTop: 6 }}>400 / 500 / 600 / 700</div>
          </div>
        </div>
      </Section>

      <Section title="Spacing & radius" kicker="03 — Geometry">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ fontWeight: 700, marginBottom: 10 }}>Spacing scale</div>
            {[4, 8, 12, 16, 24, 32, 48].map(n => (
              <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '4px 0' }}>
                <div style={{ width: 40, fontSize: 12, color: 'var(--color-muted)', fontFamily: 'ui-monospace, monospace' }}>{n}px</div>
                <div style={{ width: n, height: 12, background: 'var(--color-primary-500)', borderRadius: 3 }} />
              </div>
            ))}
          </div>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ fontWeight: 700, marginBottom: 14 }}>Radius</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
              {[{r: 6, l: 'sm'}, {r: 8, l: 'md (btn)'}, {r: 12, l: 'lg (card)'}, {r: 16, l: 'xl'}, {r: 999, l: 'pill'}].map(b => (
                <div key={b.l} style={{ textAlign: 'center' }}>
                  <div style={{ width: 56, height: 56, background: 'var(--color-primary-100)', border: '1.5px solid var(--color-primary-300)', borderRadius: b.r }} />
                  <div style={{ fontSize: 11, color: 'var(--color-muted)', marginTop: 4, fontFamily: 'ui-monospace, monospace' }}>{b.l}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ fontWeight: 700, marginBottom: 14 }}>Shadows</div>
            {['xs', 'sm', 'md', 'lg'].map(s => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
                <div style={{ width: 56, height: 40, background: 'var(--color-surface)', borderRadius: 8, boxShadow: `var(--shadow-${s})` }} />
                <div style={{ fontSize: 12, color: 'var(--color-muted)', fontFamily: 'ui-monospace, monospace' }}>--shadow-{s}</div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section title="Components" kicker="04 — Building blocks">
        <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div>
            <div style={{ fontSize: 12, color: 'var(--color-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>Buttons</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <button className="btn btn-primary">Get started</button>
              <button className="btn btn-solid">Solid ink</button>
              <button className="btn btn-secondary">Secondary</button>
              <button className="btn btn-ghost">Ghost</button>
              <button className="btn btn-primary btn-lg">Large CTA <Icon name="arrow-right" size={16} /></button>
              <button className="btn btn-secondary btn-sm">Small</button>
            </div>
          </div>

          <div>
            <div style={{ fontSize: 12, color: 'var(--color-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>Badges</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              {['tech','language','creative','music','fitness','cooking','business','academic'].map(c => (
                <CategoryBadge key={c} category={c} />
              ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginTop: 10 }}>
              <StatusBadge status="pending" />
              <StatusBadge status="accepted" />
              <StatusBadge status="completed" />
              <StatusBadge status="rejected" />
              <FormatBadge format="Online" />
              <FormatBadge format="In-Person" />
              <FormatBadge format="Both" />
            </div>
          </div>

          <div>
            <div style={{ fontSize: 12, color: 'var(--color-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>Form controls</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, maxWidth: 700 }}>
              <input className="input" placeholder="Email address" />
              <input className="input" placeholder="Password" type="password" />
              <SearchBar value="" onChange={() => {}} placeholder="Search skills…" />
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
                <input type="checkbox" className="checkbox" defaultChecked /> Remember me
              </label>
            </div>
          </div>

          <div>
            <div style={{ fontSize: 12, color: 'var(--color-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>Stars · Avatars</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'center' }}>
              <StarRating value={4.9} size={18} showValue />
              <StarRating value={3} size={18} />
              <div style={{ display: 'flex', gap: -8, alignItems: 'center' }}>
                {window.SF_DATA.users.slice(0, 5).map((u, i) => (
                  <div key={u.id} style={{ marginLeft: i === 0 ? 0 : -10 }}>
                    <Avatar user={u} size={36} ring />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div style={{ fontSize: 12, color: 'var(--color-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>Skill listing card</div>
            <div style={{ maxWidth: 360 }}>
              <SkillListingCard listing={window.SF_DATA.listings[0]} />
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
};

window.DesignSystemPage = DesignSystemPage;
