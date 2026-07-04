// SkillForge — Admin dashboard
// Self-contained SVG charts: line, bar, donut

const LineChart = ({ data, height = 220, color = '#6E45F2', fill = 'rgba(110,69,242,0.12)' }) => {
  const w = 900;
  const h = height;
  const pad = { l: 32, r: 16, t: 12, b: 24 };
  const max = Math.max(...data);
  const min = 0;
  const xStep = (w - pad.l - pad.r) / (data.length - 1);
  const yScale = (v) => pad.t + (h - pad.t - pad.b) * (1 - (v - min) / (max - min));
  const points = data.map((v, i) => [pad.l + i * xStep, yScale(v)]);
  const pathD = points.map((p, i) => (i === 0 ? 'M' : 'L') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const fillD = pathD + ` L ${points[points.length - 1][0]} ${h - pad.b} L ${points[0][0]} ${h - pad.b} Z`;
  const yTicks = 4;
  const gridYs = Array.from({ length: yTicks + 1 }, (_, i) => pad.t + ((h - pad.t - pad.b) * i) / yTicks);

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
      <defs>
        <linearGradient id="lineFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {gridYs.map((y, i) => (
        <line key={i} x1={pad.l} x2={w - pad.r} y1={y} y2={y} stroke="var(--color-border)" strokeDasharray="2 4" />
      ))}
      {gridYs.map((y, i) => {
        const val = Math.round(max - ((max - min) * i) / yTicks);
        return <text key={'l'+i} x={pad.l - 8} y={y + 4} fontSize={11} fill="var(--color-muted)" textAnchor="end">{val}</text>;
      })}
      <path d={fillD} fill="url(#lineFill)" />
      <path d={pathD} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {points.map(([x, y], i) => (
        i === points.length - 1 ? (
          <g key={i}>
            <circle cx={x} cy={y} r={8} fill={color} fillOpacity="0.18" />
            <circle cx={x} cy={y} r={4} fill="white" stroke={color} strokeWidth="2" />
          </g>
        ) : null
      ))}
      {/* x labels */}
      {[0, Math.floor(data.length / 4), Math.floor(data.length / 2), Math.floor(3 * data.length / 4), data.length - 1].map(i => (
        <text key={'x' + i} x={pad.l + i * xStep} y={h - 6} fontSize={11} fill="var(--color-muted)" textAnchor="middle">
          {`Day ${i + 1}`}
        </text>
      ))}
    </svg>
  );
};

const BarChart = ({ data, color = '#6E45F2', height = 280 }) => {
  const max = Math.max(...data.map(d => d.count));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {data.map(d => {
        const pct = (d.count / max) * 100;
        return (
          <div key={d.name} style={{ display: 'grid', gridTemplateColumns: '110px 1fr 48px', gap: 12, alignItems: 'center' }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-ink)' }}>{d.name}</span>
            <div style={{ height: 12, background: 'var(--color-surface-2)', borderRadius: 999, overflow: 'hidden' }}>
              <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 999, transition: 'width 0.6s ease' }} />
            </div>
            <span style={{ fontSize: 13, color: 'var(--color-muted)', textAlign: 'right', fontFamily: 'ui-monospace, monospace' }}>{d.count}</span>
          </div>
        );
      })}
    </div>
  );
};

const DonutChart = ({ data, size = 200 }) => {
  const total = data.reduce((s, d) => s + d.value, 0);
  const r = size / 2;
  const stroke = 28;
  const rad = r - stroke / 2 - 2;
  const C = 2 * Math.PI * rad;
  let offset = 0;
  const segments = data.map((d, i) => {
    const frac = d.value / total;
    const len = frac * C;
    const seg = { ...d, dash: `${len} ${C - len}`, dashOffset: -offset };
    offset += len;
    return seg;
  });

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 28, flexWrap: 'wrap' }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={r} cy={r} r={rad} fill="none" stroke="var(--color-surface-2)" strokeWidth={stroke} />
          {segments.map((s, i) => (
            <circle key={i}
              cx={r} cy={r} r={rad} fill="none"
              stroke={s.color} strokeWidth={stroke}
              strokeDasharray={s.dash}
              strokeDashoffset={s.dashOffset}
              strokeLinecap="butt"
            />
          ))}
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800 }}>{total}</div>
          <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>exchanges</div>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1, minWidth: 180 }}>
        {data.map(d => (
          <div key={d.label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 12, height: 12, borderRadius: 4, background: d.color, flexShrink: 0 }} />
            <span style={{ flex: 1, fontSize: 14, fontWeight: 500 }}>{d.label}</span>
            <span style={{ fontSize: 13, fontWeight: 700 }}>{d.value}</span>
            <span style={{ fontSize: 12, color: 'var(--color-muted)', width: 36, textAlign: 'right' }}>{Math.round(d.value / total * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// === Card wrapper ===
const ChartCard = ({ title, subtitle, action, children }) => (
  <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
      <div>
        <h3 style={{ fontSize: 17, fontWeight: 700 }}>{title}</h3>
        {subtitle && <div style={{ fontSize: 13, color: 'var(--color-muted)', marginTop: 2 }}>{subtitle}</div>}
      </div>
      {action}
    </div>
    {children}
  </div>
);

const AdminDashboardPage = ({ onNav }) => {
  const [active, setActive] = useState('overview');
  const me = window.SF_DATA.me;

  const sidebarItems = [
    { id: 'overview',  title: 'Overview',  icon: 'layout-dashboard' },
    { id: 'users',     title: 'Users',     icon: 'users' },
    { id: 'listings',  title: 'Listings',  icon: 'package' },
    { id: 'exchanges', title: 'Exchanges', icon: 'arrow-left-right' },
    { id: 'reports',   title: 'Reports',   icon: 'flag',     badge: window.SF_DATA.flagged.length },
    { id: 'analytics', title: 'Analytics', icon: 'bar-chart-3' },
    { label: 'System' },
    { id: 'settings',  title: 'Settings',  icon: 'settings-2' },
    { divider: 'l' },
    { id: 'logout',    title: 'Log out',   icon: 'log-out' },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--color-bg)' }}>
      <AppSidebar
        items={sidebarItems}
        active={active}
        onNavItem={(id) => { if (id === 'logout') onNav('landing'); else setActive(id); }}
        footer={
          <button
            onClick={() => onNav('dashboard')}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: 12, borderRadius: 12,
              background: 'var(--color-surface-2)', border: '1px solid var(--color-border)',
              cursor: 'pointer', width: '100%', textAlign: 'left',
            }}
          >
            <Avatar user={me} size={36} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{me.name}</div>
              <div style={{ fontSize: 11, color: 'var(--color-muted)' }}>Admin · view as member</div>
            </div>
            <Icon name="chevron-up" size={14} color="var(--color-muted)" />
          </button>
        }
      />

      <main style={{ flex: 1, minWidth: 0, padding: '32px 40px 80px' }} className="app-main">
        {/* Top bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, gap: 16, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-primary-600)', marginBottom: 4 }}>Admin · Overview</div>
            <h1 style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-0.025em' }}>Platform health</h1>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary"><Icon name="download" size={14} /> Export</button>
            <button className="btn btn-primary"><Icon name="bell-dot" size={14} /> 3 alerts</button>
          </div>
        </div>

        {/* Top stats */}
        <Reveal stagger style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 32 }}>
          <StatsCard icon="users"          label="Total users"          value="1,247" trend={8}  tone="primary" />
          <StatsCard icon="package"        label="Total listings"       value="2,418" trend={12} tone="coral" />
          <StatsCard icon="arrow-left-right" label="Active exchanges"   value="316"   trend={5}  tone="blue" />
          <StatsCard icon="check-check"    label="Completion rate"      value="78%"   trend={2}  tone="mint" />
          <StatsCard icon="flag"           label="Flagged listings"     value="3"     trend={-50} tone="amber" />
          <StatsCard icon="user-round-plus" label="New this week"       value="118"   trend={24} tone="primary" />
        </Reveal>

        {/* Charts row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 16, marginBottom: 16 }} className="admin-grid">
          <ChartCard
            title="New user signups"
            subtitle="Last 30 days"
            action={
              <div style={{ display: 'flex', gap: 4, background: 'var(--color-surface-2)', borderRadius: 8, padding: 3 }}>
                {['7d','30d','90d'].map((p, i) => (
                  <button key={p} style={{
                    padding: '6px 12px', borderRadius: 6, border: 'none', fontSize: 12, fontWeight: 600, cursor: 'pointer',
                    background: i === 1 ? 'var(--color-surface)' : 'transparent',
                    color: i === 1 ? 'var(--color-ink)' : 'var(--color-muted)',
                    boxShadow: i === 1 ? 'var(--shadow-xs)' : 'none',
                  }}>{p}</button>
                ))}
              </div>
            }
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 8 }}>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 32, letterSpacing: '-0.025em' }}>1,247</span>
                <span style={{ fontSize: 13, color: 'var(--color-success)', fontWeight: 600 }}><Icon name="trending-up" size={13} /> +24% vs last month</span>
              </div>
            </div>
            <LineChart data={window.SF_DATA.signups30d} />
          </ChartCard>

          <ChartCard
            title="Exchange status breakdown"
            subtitle="All-time"
          >
            <DonutChart data={[
              { label: 'Completed', value: 890, color: '#6E45F2' },
              { label: 'Accepted',  value: 316, color: '#34D7A8' },
              { label: 'Pending',   value: 142, color: '#F5B528' },
              { label: 'Rejected',  value: 58,  color: '#E5484D' },
            ]} />
          </ChartCard>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 32 }} className="admin-grid">
          <ChartCard title="Most offered skills" subtitle="Top 10 categories">
            <BarChart data={window.SF_DATA.offeredSkills} color="#6E45F2" />
          </ChartCard>
          <ChartCard title="Most requested skills" subtitle="What people want to learn">
            <BarChart data={window.SF_DATA.wantedSkills} color="#FB5E40" />
          </ChartCard>
        </div>

        {/* Recent exchanges */}
        <section style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 style={{ fontSize: 22, fontWeight: 700 }}>Recent exchanges</h2>
            <button className="btn btn-ghost btn-sm">View all <Icon name="arrow-right" size={14} /></button>
          </div>
          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 720 }}>
                <thead style={{ background: 'var(--color-surface-2)' }}>
                  <tr>
                    {['Members', 'Skill traded', 'Status', 'Started', 'Actions'].map(h => (
                      <th key={h} style={{ padding: '14px 20px', fontSize: 12, fontWeight: 700, color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'left' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {window.SF_DATA.exchanges.map(ex => {
                    const partner = window.SF_DATA.findUser(ex.partnerId);
                    return (
                      <tr key={ex.id} style={{ borderTop: '1px solid var(--color-border)' }}>
                        <td style={{ padding: '14px 20px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{ display: 'flex' }}>
                              <Avatar user={me} size={28} ring />
                              <div style={{ marginLeft: -8 }}><Avatar user={partner} size={28} ring /></div>
                            </div>
                            <div style={{ fontSize: 13, fontWeight: 500 }}>{me.name.split(' ')[0]} ↔ {partner.name.split(' ')[0]}</div>
                          </div>
                        </td>
                        <td style={{ padding: '14px 20px', fontSize: 13 }}>
                          <span style={{ color: 'var(--color-muted)' }}>{ex.offered}</span>
                          <span style={{ margin: '0 6px', color: 'var(--color-primary-500)' }}>↔</span>
                          <span style={{ color: 'var(--color-muted)' }}>{ex.wanted}</span>
                        </td>
                        <td style={{ padding: '14px 20px' }}><StatusBadge status={ex.status} /></td>
                        <td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--color-muted)' }}>{ex.date}</td>
                        <td style={{ padding: '14px 20px' }}>
                          <button className="btn btn-ghost btn-sm">View <Icon name="external-link" size={12} /></button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Flagged listings */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 16 }} className="admin-grid">
          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ fontSize: 22, fontWeight: 700 }}>Flagged listings</h2>
              <span className="badge" style={{ background: 'var(--color-warning-bg)', color: '#8A5A0A' }}>
                <Icon name="alert-triangle" size={12} /> {window.SF_DATA.flagged.length} need review
              </span>
            </div>
            <div className="card" style={{ overflow: 'hidden' }}>
              {window.SF_DATA.flagged.map((f, i) => (
                <div key={f.id} style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  padding: '14px 20px',
                  borderTop: i === 0 ? 'none' : '1px solid var(--color-border)',
                }}>
                  <span style={{
                    width: 36, height: 36, borderRadius: 10,
                    background: 'var(--color-warning-bg)', color: '#E49B17',
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}><Icon name="flag" size={16} /></span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>{f.reason} · reported by {f.reporter} · {f.date}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-secondary btn-sm">Review</button>
                    <button className="btn btn-sm" style={{ background: 'var(--color-error)', color: 'white' }}>Remove</button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ fontSize: 22, fontWeight: 700 }}>New users</h2>
              <button className="btn btn-ghost btn-sm">All users <Icon name="arrow-right" size={14} /></button>
            </div>
            <div className="card" style={{ overflow: 'hidden' }}>
              {window.SF_DATA.newUsers.map((u, i) => {
                const color = ['linear-gradient(135deg,#6E45F2,#B65EE3)','linear-gradient(135deg,#FB5E40,#FFA663)','linear-gradient(135deg,#14B987,#34D7A8)','linear-gradient(135deg,#3B82F6,#60A5FA)','linear-gradient(135deg,#E49B17,#F5B528)'][i];
                return (
                  <div key={u.id} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '14px 20px',
                    borderTop: i === 0 ? 'none' : '1px solid var(--color-border)',
                  }}>
                    <Avatar user={{ name: u.name, initials: u.name.split(' ').map(s => s[0]).join(''), color }} size={36} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{u.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--color-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{u.listings} listings</div>
                      <div style={{ fontSize: 11, color: 'var(--color-muted)' }}>{u.joined}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

window.AdminDashboardPage = AdminDashboardPage;
