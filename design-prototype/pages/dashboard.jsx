// SkillForge — App sidebar shared between dashboard variants
const AppSidebar = ({ items, active, onNavItem, footer, onSwitch }) => {
  return (
    <aside style={{
      width: 248, flexShrink: 0,
      background: 'var(--color-surface)',
      borderRight: '1px solid var(--color-border)',
      display: 'flex', flexDirection: 'column',
      padding: '20px 14px',
      gap: 4,
      position: 'sticky', top: 44,
      height: 'calc(100vh - 44px)',
    }} className="app-sidebar">
      <div style={{ padding: '4px 8px 16px' }}>
        <Logo size={28} />
      </div>
      {items.map(it => {
        if (it.divider) return <div key={it.divider} style={{ borderTop: '1px solid var(--color-border)', margin: '12px 8px' }} />;
        if (it.label) return <div key={it.label} style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-muted-2)', padding: '12px 12px 4px' }}>{it.label}</div>;
        const isActive = active === it.id;
        return (
          <button
            key={it.id}
            onClick={() => onNavItem(it.id)}
            className={`sidebar-item${isActive ? ' is-active' : ''}`}
            style={{
              display: 'flex', alignItems: 'center', gap: 12, width: '100%',
              padding: '10px 14px', borderRadius: 10,
              background: isActive ? 'var(--color-primary-50)' : 'transparent',
              color: isActive ? 'var(--color-primary-700)' : 'var(--color-ink-2)',
              border: 'none', cursor: 'pointer',
              fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 14,
              textAlign: 'left',
              transition: 'background 0.2s ease, color 0.2s ease, transform 0.2s cubic-bezier(.2,.8,.2,1)',
              position: 'relative',
            }}
            onMouseEnter={(e) => { if (!isActive) { e.currentTarget.style.background = 'var(--color-surface-2)'; e.currentTarget.style.transform = 'translateX(2px)'; } }}
            onMouseLeave={(e) => { if (!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.transform = 'translateX(0)'; } }}
          >
            <Icon name={it.icon} size={18} strokeWidth={isActive ? 2.4 : 2} />
            <span style={{ flex: 1 }}>{it.title}</span>
            {it.badge != null && (
              <span style={{
                fontSize: 11, fontWeight: 700,
                padding: '2px 7px', borderRadius: 999,
                background: isActive ? 'var(--color-primary-200)' : 'var(--color-surface-2)',
                color: isActive ? 'var(--color-primary-700)' : 'var(--color-ink-2)',
                minWidth: 22, textAlign: 'center',
              }}>{it.badge}</span>
            )}
          </button>
        );
      })}
      <div style={{ flex: 1 }} />
      {footer}
    </aside>
  );
};

const UserDashboardPage = ({ onNav }) => {
  const me = window.SF_DATA.me;
  const [active, setActive] = useState('overview');
  const [exchanges, setExchanges] = useState(window.SF_DATA.exchanges);

  const sidebarItems = [
    { id: 'overview',  title: 'Overview',     icon: 'layout-dashboard' },
    { id: 'listings',  title: 'My Listings',  icon: 'package',          badge: 3 },
    { id: 'exchanges', title: 'My Exchanges', icon: 'arrow-left-right', badge: exchanges.filter(e => e.status === 'pending').length },
    { id: 'messages',  title: 'Messages',     icon: 'message-circle',   badge: 5 },
    { label: 'Account' },
    { id: 'profile',   title: 'Profile',      icon: 'user-round' },
    { id: 'settings',  title: 'Settings',     icon: 'settings-2' },
    { divider: 'log' },
    { id: 'logout',    title: 'Log out',      icon: 'log-out' },
  ];

  const myListings = window.SF_DATA.listings.filter(l => l.userId === me.id).concat(window.SF_DATA.listings.slice(2, 4).map((l, i) => ({ ...l, id: 'mine'+i, userId: me.id })));

  const updateStatus = (id, status) => {
    setExchanges(exchanges.map(e => e.id === id ? { ...e, status } : e));
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--color-bg)' }}>
      <AppSidebar
        items={sidebarItems}
        active={active}
        onNavItem={(id) => { if (id === 'logout') onNav('landing'); else setActive(id); }}
        footer={
          <button
            onClick={() => onNav('admin')}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: 12, borderRadius: 12,
              background: 'var(--color-surface-2)', border: '1px solid var(--color-border)',
              cursor: 'pointer', width: '100%', textAlign: 'left',
            }}
          >
            <Avatar user={me} size={36} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{me.name}</div>
              <div style={{ fontSize: 11, color: 'var(--color-muted)' }}>Member · view admin</div>
            </div>
            <Icon name="chevron-up" size={14} color="var(--color-muted)" />
          </button>
        }
      />

      <main style={{ flex: 1, minWidth: 0, padding: '32px 40px 80px' }} className="app-main">
        {/* Top utility row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, gap: 16, flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-0.025em' }}>
              Welcome back, {me.name.split(' ')[0]} <span style={{ display: 'inline-block', transform: 'rotate(8deg)' }}>👋</span>
            </h1>
            <p style={{ color: 'var(--color-muted)', marginTop: 4 }}>You have 2 pending requests and 1 session scheduled this week.</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary"><Icon name="search" size={14} /> Browse</button>
            <button className="btn btn-primary"><Icon name="plus" size={14} /> New listing</button>
          </div>
        </div>

        {/* Stats row */}
        <Reveal stagger style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14, marginBottom: 32 }}>
          <StatsCard icon="package"          label="Active listings"    value="3"   trend={null} tone="primary" />
          <StatsCard icon="clock"            label="Pending requests"   value="2"   trend={null} tone="amber" />
          <StatsCard icon="check-check"      label="Completed exchanges" value="14" trend={12}   tone="mint" />
          <StatsCard icon="star"             label="Average rating"      value="4.9" trend={null} tone="coral" />
        </Reveal>

        {/* Exchange requests */}
        <section style={{ marginBottom: 40 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 style={{ fontSize: 22, fontWeight: 700 }}>My exchange requests</h2>
            <button className="btn btn-ghost btn-sm">View all <Icon name="arrow-right" size={14} /></button>
          </div>
          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 800 }}>
                <thead>
                  <tr style={{ background: 'var(--color-surface-2)', textAlign: 'left' }}>
                    {['Partner', 'Skill offered', 'Skill wanted', 'Status', 'Date', 'Actions'].map(h => (
                      <th key={h} style={{ padding: '14px 20px', fontSize: 12, fontWeight: 700, color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {exchanges.map(ex => {
                    const partner = window.SF_DATA.findUser(ex.partnerId);
                    return (
                      <tr key={ex.id} style={{ borderTop: '1px solid var(--color-border)' }}>
                        <td style={{ padding: '14px 20px' }}>
                          <UserProfileMini user={partner} size="sm" />
                        </td>
                        <td style={{ padding: '14px 20px', fontSize: 14, fontWeight: 500 }}>{ex.offered}</td>
                        <td style={{ padding: '14px 20px', fontSize: 14, fontWeight: 500 }}>{ex.wanted}</td>
                        <td style={{ padding: '14px 20px' }}><StatusBadge status={ex.status} /></td>
                        <td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--color-muted)' }}>{ex.date}</td>
                        <td style={{ padding: '14px 20px' }}>
                          <ExchangeActions status={ex.status} onAccept={() => updateStatus(ex.id, 'accepted')} onReject={() => updateStatus(ex.id, 'rejected')} onComplete={() => updateStatus(ex.id, 'completed')} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* My listings */}
        <section style={{ marginBottom: 40 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 style={{ fontSize: 22, fontWeight: 700 }}>My active listings</h2>
            <button className="btn btn-ghost btn-sm"><Icon name="plus" size={14} /> New</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {myListings.slice(0, 3).map(l => (
              <MyListingCard key={l.id} listing={l} />
            ))}
          </div>
        </section>

        {/* Recommended */}
        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div>
              <h2 style={{ fontSize: 22, fontWeight: 700 }}>Recommended matches</h2>
              <p style={{ color: 'var(--color-muted)', fontSize: 14, marginTop: 4 }}>People who want what you offer — and offer what you want.</p>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => onNav('browse')}>Browse all <Icon name="arrow-right" size={14} /></button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {window.SF_DATA.recommended.map(l => (
              <SkillListingCard key={l.id} listing={l} onClick={() => onNav('detail', l.id)} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

const ExchangeActions = ({ status, onAccept, onReject, onComplete }) => {
  if (status === 'pending') {
    return (
      <div style={{ display: 'flex', gap: 6 }}>
        <button className="btn btn-sm" onClick={onAccept} style={{ background: 'var(--color-success)', color: 'white' }}>Accept</button>
        <button className="btn btn-secondary btn-sm" onClick={onReject}>Reject</button>
      </div>
    );
  }
  if (status === 'accepted') {
    return <button className="btn btn-primary btn-sm" onClick={onComplete}>Mark complete</button>;
  }
  if (status === 'completed') {
    return <button className="btn btn-secondary btn-sm"><Icon name="star" size={13} /> Review</button>;
  }
  return <button className="btn btn-ghost btn-sm" style={{ color: 'var(--color-muted)' }}>Archive</button>;
};

const MyListingCard = ({ listing }) => {
  const [paused, setPaused] = useState(false);
  return (
    <div className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <CategoryBadge category={listing.category} />
        <span className="badge" style={{
          background: paused ? 'var(--color-surface-2)' : 'var(--color-success-bg)',
          color: paused ? 'var(--color-muted)' : '#0B7A57',
        }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: paused ? 'var(--color-muted-2)' : 'var(--color-success)' }} />
          {paused ? 'Paused' : 'Active'}
        </span>
      </div>
      <h3 style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.3 }}>{listing.title}</h3>
      <div style={{ display: 'flex', gap: 12, fontSize: 12, color: 'var(--color-muted)' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Icon name="eye" size={12} /> 248 views</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Icon name="message-circle" size={12} /> 9 requests</span>
      </div>
      <div style={{ display: 'flex', gap: 6, marginTop: 'auto', paddingTop: 6 }}>
        <button className="btn btn-secondary btn-sm" style={{ flex: 1 }}><Icon name="pencil" size={12} /> Edit</button>
        <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => setPaused(!paused)}>
          <Icon name={paused ? 'play' : 'pause'} size={12} /> {paused ? 'Resume' : 'Pause'}
        </button>
        <button className="btn btn-ghost btn-sm btn-icon" style={{ color: 'var(--color-error)' }}><Icon name="trash-2" size={14} /></button>
      </div>
    </div>
  );
};

window.UserDashboardPage = UserDashboardPage;
window.AppSidebar = AppSidebar;
