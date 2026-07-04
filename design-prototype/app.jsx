// SkillForge — main router
const App = () => {
  const [page, setPage] = useState('landing');
  const [listingId, setListingId] = useState(null);

  // Scroll to top on page change
  useEffect(() => { window.scrollTo(0, 0); }, [page]);

  const navigate = (p, id) => {
    if (id != null) setListingId(id);
    setPage(p);
  };

  const tabs = [
    { id: 'design',    label: 'Design System', icon: 'palette' },
    { id: 'landing',   label: 'Landing',       icon: 'home' },
    { id: 'browse',    label: 'Browse',        icon: 'search' },
    { id: 'detail',    label: 'Listing',       icon: 'file-text' },
    { id: 'dashboard', label: 'User',          icon: 'user-round' },
    { id: 'admin',     label: 'Admin',         icon: 'shield' },
    { id: 'auth',      label: 'Auth',          icon: 'log-in' },
  ];

  return (
    <div>
      {/* Page switcher app-bar */}
      <div className="app-bar">
        <div className="app-bar-brand">
          <span style={{
            width: 18, height: 18, borderRadius: 4,
            background: 'var(--gradient-primary)',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon name="zap" size={12} color="white" strokeWidth={3} />
          </span>
          SkillForge
          <span style={{ fontSize: 10, fontWeight: 500, color: 'rgba(255,255,255,0.5)', marginLeft: 4 }}>v0.9</span>
        </div>
        <div style={{ display: 'flex', gap: 2, overflowX: 'auto' }} className="no-scrollbar">
          {tabs.map(t => (
            <button key={t.id} onClick={() => navigate(t.id, t.id === 'detail' ? 'l1' : null)} className={`app-bar-tab${page === t.id ? ' active' : ''}`}>
              <Icon name={t.icon} size={12} strokeWidth={2.4} />
              {t.label}
            </button>
          ))}
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 10, alignItems: 'center', color: 'rgba(255,255,255,0.55)', fontSize: 11 }}>
          <Icon name="git-branch" size={12} />
          <span>Review build</span>
          <ThemeToggle variant="app" />
        </div>
      </div>

      <div className="page-shell">
        {page === 'design'    && <DesignSystemPage />}
        {page === 'landing'   && <LandingPage onNav={navigate} />}
        {page === 'browse'    && <BrowsePage onNav={navigate} />}
        {page === 'detail'    && <ListingDetailPage onNav={navigate} listingId={listingId || 'l1'} />}
        {page === 'dashboard' && <UserDashboardPage onNav={navigate} />}
        {page === 'admin'     && <AdminDashboardPage onNav={navigate} />}
        {page === 'auth'      && <AuthPage onNav={navigate} />}
      </div>
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <ThemeProvider>
    <App />
  </ThemeProvider>
);
