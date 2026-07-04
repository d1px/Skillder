// SkillForge — Auth pages (login + register)
const TagInput = ({ value, onChange, placeholder, suggestions = [] }) => {
  const [text, setText] = useState('');
  const add = (t) => {
    const v = t.trim();
    if (!v || value.includes(v)) return;
    onChange([...value, v]);
    setText('');
  };
  const remove = (t) => onChange(value.filter(x => x !== t));
  return (
    <div style={{
      display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center',
      minHeight: 44, padding: 6,
      background: 'var(--color-surface)', border: '1px solid var(--color-border-strong)', borderRadius: 8,
      cursor: 'text',
    }} onClick={(e) => e.currentTarget.querySelector('input').focus()}>
      {value.map(t => (
        <span key={t} className="badge" style={{ background: 'var(--color-primary-50)', color: 'var(--color-primary-700)', height: 28, padding: '0 6px 0 12px', fontSize: 13 }}>
          {t}
          <button
            onClick={(e) => { e.stopPropagation(); remove(t); }}
            style={{
              width: 18, height: 18, borderRadius: '50%', background: 'var(--color-primary-200)',
              border: 'none', cursor: 'pointer',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary-700)',
            }}
          ><Icon name="x" size={11} strokeWidth={3} /></button>
        </span>
      ))}
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(text); }
          if (e.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1));
        }}
        placeholder={value.length ? '' : placeholder}
        style={{
          flex: 1, minWidth: 120, border: 'none', outline: 'none', background: 'transparent',
          fontSize: 14, color: 'var(--color-ink)', padding: '6px 8px',
        }}
      />
    </div>
  );
};

const AuthSplitGraphic = ({ mode }) => (
  <div style={{
    flex: 1, minHeight: 600, position: 'relative', overflow: 'hidden',
    background: 'var(--color-ink)',
    backgroundImage: 'var(--gradient-mesh)',
    borderRadius: 24,
    padding: 48,
    display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
    color: 'white',
  }}>
    <Logo size={36} white />

    <div style={{ position: 'relative', flex: 1, marginTop: 24 }}>
      {/* Floating chips */}
      <FloatingSkillBadge tone="primary" style={{ top: '5%',  left: '10%' }} delay={0} rotate={-4}>
        <Icon name="code-2" size={14} /> React
      </FloatingSkillBadge>
      <FloatingSkillBadge tone="coral" style={{ top: '12%', right: '5%' }} delay={1} rotate={5}>
        <Icon name="languages" size={14} /> Spanish
      </FloatingSkillBadge>
      <FloatingSkillBadge tone="mint" style={{ top: '40%', left: '0%' }} delay={2} rotate={-2}>
        <Icon name="camera" size={14} /> Photography
      </FloatingSkillBadge>
      <FloatingSkillBadge tone="default" style={{ top: '52%', right: '8%' }} delay={0.4} rotate={3}>
        <Icon name="music-2" size={14} /> Guitar
      </FloatingSkillBadge>
      <FloatingSkillBadge tone="primary" style={{ bottom: '14%', left: '12%' }} delay={1.6} rotate={-5}>
        <Icon name="chef-hat" size={14} /> Pasta
      </FloatingSkillBadge>
      <FloatingSkillBadge tone="coral" style={{ bottom: '4%', right: '14%' }} delay={2.4} rotate={6}>
        <Icon name="heart-pulse" size={14} /> Yoga
      </FloatingSkillBadge>

      {/* Central swap visual */}
      <div style={{
        position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
        display: 'flex', alignItems: 'center', gap: 16,
      }}>
        <div style={{
          background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.16)', borderRadius: 18, padding: 16,
          width: 140,
        }}>
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700, marginBottom: 8 }}>You teach</div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>React patterns</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
            <Avatar user={window.SF_DATA.users[0]} size={22} /> <span style={{ fontSize: 12 }}>Maya</span>
          </div>
        </div>
        <div style={{
          width: 48, height: 48, borderRadius: 14,
          background: 'var(--gradient-primary)', boxShadow: '0 8px 24px -4px rgba(110,69,242,0.5)',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon name="repeat" size={22} color="white" strokeWidth={2.5} />
        </div>
        <div style={{
          background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.16)', borderRadius: 18, padding: 16,
          width: 140,
        }}>
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700, marginBottom: 8 }}>You learn</div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>Spanish, native</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
            <Avatar user={window.SF_DATA.users[1]} size={22} /> <span style={{ fontSize: 12 }}>Diego</span>
          </div>
        </div>
      </div>
    </div>

    <div>
      <h2 style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-0.025em', lineHeight: 1.1, marginBottom: 12 }}>
        {mode === 'login' ? 'Welcome back to the trade floor.' : 'Trade what you know for what you want.'}
      </h2>
      <p style={{ color: 'rgba(255,255,255,0.7)', maxWidth: 380, lineHeight: 1.5 }}>
        {mode === 'login'
          ? 'Pick up where you left off — your pending requests and matches are waiting.'
          : 'Two new members joined in the last hour. Your first exchange is closer than you think.'}
      </p>
      <div style={{ display: 'flex', gap: 16, marginTop: 24, alignItems: 'center' }}>
        <div style={{ display: 'flex' }}>
          {window.SF_DATA.users.slice(0, 4).map((u, i) => (
            <div key={u.id} style={{ marginLeft: i === 0 ? 0 : -8 }}><Avatar user={u} size={32} ring /></div>
          ))}
        </div>
        <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)' }}>
          <strong style={{ color: 'white' }}>1,247</strong> members trading skills today
        </div>
      </div>
    </div>
  </div>
);

const AuthPage = ({ onNav }) => {
  const [mode, setMode] = useState('login');
  // Login state
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  // Register state
  const [fullName, setFullName] = useState('');
  const [pw2, setPw2]           = useState('');
  const [offers, setOffers]     = useState([]);
  const [wants, setWants]       = useState([]);
  const [agree, setAgree]       = useState(false);
  const [showPw, setShowPw]     = useState(false);

  const submit = (e) => {
    e.preventDefault();
    onNav('dashboard');
  };

  return (
    <div style={{ background: 'var(--color-bg)', minHeight: '100vh', padding: '24px' }}>
      <div style={{ maxWidth: 1240, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'stretch', minHeight: 'calc(100vh - 92px)' }} className="auth-grid">

        <AuthSplitGraphic mode={mode} />

        {/* Form panel */}
        <div style={{
          background: 'var(--color-surface)', borderRadius: 24, border: '1px solid var(--color-border)',
          padding: 48, display: 'flex', flexDirection: 'column',
          boxShadow: 'var(--shadow-sm)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
            <button onClick={() => onNav('landing')} className="btn btn-ghost btn-sm" style={{ paddingLeft: 8, marginLeft: -8 }}>
              <Icon name="arrow-left" size={14} /> Back
            </button>
            <div style={{
              display: 'flex', background: 'var(--color-surface-2)', borderRadius: 999, padding: 3,
            }}>
              {['login','register'].map(m => (
                <button key={m} onClick={() => setMode(m)} style={{
                  padding: '8px 16px', borderRadius: 999, border: 'none',
                  background: mode === m ? 'var(--color-surface)' : 'transparent',
                  fontSize: 13, fontWeight: 600, cursor: 'pointer',
                  color: mode === m ? 'var(--color-ink)' : 'var(--color-muted)',
                  boxShadow: mode === m ? 'var(--shadow-xs)' : 'none',
                  fontFamily: 'var(--font-display)',
                }}>{m === 'login' ? 'Log in' : 'Sign up'}</button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 32 }}>
            <h1 style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-0.025em', marginBottom: 8 }}>
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h1>
            <p style={{ color: 'var(--color-muted)' }}>
              {mode === 'login'
                ? <>New here? <button onClick={() => setMode('register')} className="link" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>Create an account</button>.</>
                : <>Already a member? <button onClick={() => setMode('login')} className="link" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>Log in instead</button>.</>}
            </p>
          </div>

          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16, flex: 1 }}>
            {mode === 'register' && (
              <FormField label="Full name">
                <input className="input" placeholder="e.g. Maya Chen" value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </FormField>
            )}
            <FormField label="Email">
              <input className="input" type="email" placeholder="you@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </FormField>
            <FormField label="Password" hint={mode === 'login' ? <button type="button" className="link" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>Forgot?</button> : null}>
              <div style={{ position: 'relative' }}>
                <input
                  className="input"
                  type={showPw ? 'text' : 'password'}
                  placeholder={mode === 'register' ? 'At least 8 characters' : '••••••••'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingRight: 44 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  style={{
                    position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
                    width: 32, height: 32, border: 'none', background: 'transparent', cursor: 'pointer',
                    color: 'var(--color-muted)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    borderRadius: 6,
                  }}
                ><Icon name={showPw ? 'eye-off' : 'eye'} size={16} /></button>
              </div>
            </FormField>

            {mode === 'register' && (
              <>
                <FormField label="Confirm password">
                  <input className="input" type="password" placeholder="Re-enter password" value={pw2} onChange={(e) => setPw2(e.target.value)} />
                </FormField>
                <FormField label="Skills I can teach" hint="Press Enter to add">
                  <TagInput value={offers} onChange={setOffers} placeholder="e.g. React, Spanish, Watercolour" />
                </FormField>
                <FormField label="Skills I want to learn" hint="Press Enter to add">
                  <TagInput value={wants} onChange={setWants} placeholder="e.g. Photography, French" />
                </FormField>
              </>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
              {mode === 'login' ? (
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14 }}>
                  <input type="checkbox" className="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                  Remember me for 30 days
                </label>
              ) : (
                <label style={{ display: 'inline-flex', alignItems: 'flex-start', gap: 8, cursor: 'pointer', fontSize: 13, lineHeight: 1.5 }}>
                  <input type="checkbox" className="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} style={{ marginTop: 2 }} />
                  <span>I agree to the <a href="#" className="link">Terms</a> and <a href="#" className="link">Community Guidelines</a>.</span>
                </label>
              )}
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 8 }}>
              {mode === 'login' ? 'Log in' : 'Create my account'}
              <Icon name="arrow-right" size={16} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '8px 0' }}>
              <div style={{ flex: 1, height: 1, background: 'var(--color-border)' }} />
              <span style={{ fontSize: 12, color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>or continue with</span>
              <div style={{ flex: 1, height: 1, background: 'var(--color-border)' }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <button type="button" className="btn btn-secondary" style={{ height: 48 }}>
                <GoogleLogo /> Google
              </button>
              <button type="button" className="btn btn-secondary" style={{ height: 48 }}>
                <Icon name="github" size={18} /> GitHub
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const FormField = ({ label, hint, children }) => (
  <div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
      <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-ink)' }}>{label}</label>
      {hint && <span style={{ fontSize: 12, color: 'var(--color-muted)' }}>{hint}</span>}
    </div>
    {children}
  </div>
);

const GoogleLogo = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A10.99 10.99 0 0 0 12 23z"/>
    <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.07H2.18A11.005 11.005 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l3.66-2.83z"/>
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.83C6.71 7.31 9.14 5.38 12 5.38z"/>
  </svg>
);

window.AuthPage = AuthPage;
