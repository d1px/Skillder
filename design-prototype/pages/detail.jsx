// SkillForge — Listing detail page
const AvailabilityGrid = () => {
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const slots = ['Morning', 'Afternoon', 'Evening'];
  // Pseudo-availability map for Maya
  const available = {
    Mon: { Morning: true,  Afternoon: false, Evening: true  },
    Tue: { Morning: false, Afternoon: true,  Evening: true  },
    Wed: { Morning: false, Afternoon: false, Evening: true  },
    Thu: { Morning: true,  Afternoon: false, Evening: true  },
    Fri: { Morning: false, Afternoon: true,  Evening: false },
    Sat: { Morning: true,  Afternoon: true,  Evening: false },
    Sun: { Morning: false, Afternoon: true,  Evening: false },
  };
  return (
    <div style={{ overflowX: 'auto' }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: '80px repeat(7, 1fr)',
        gap: 6, minWidth: 540,
      }}>
        <div />
        {days.map(d => (
          <div key={d} style={{ textAlign: 'center', fontSize: 12, fontWeight: 700, color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{d}</div>
        ))}
        {slots.map(slot => (
          <React.Fragment key={slot}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-ink)', display: 'flex', alignItems: 'center' }}>{slot}</div>
            {days.map(d => {
              const on = available[d][slot];
              return (
                <div
                  key={d + slot}
                  style={{
                    height: 36,
                    borderRadius: 6,
                    background: on ? 'var(--color-primary-100)' : 'var(--color-surface-2)',
                    border: '1px solid ' + (on ? 'var(--color-primary-300)' : 'var(--color-border)'),
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: on ? 'var(--color-primary-700)' : 'var(--color-muted-2)',
                  }}
                >
                  {on ? <Icon name="check" size={14} strokeWidth={2.5} /> : null}
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

const ReviewsBlock = ({ user, listingId }) => {
  const reviews = window.SF_DATA.reviews.filter(r => r.listingId === listingId);
  const dist = [5, 4, 3, 2, 1].map(stars => {
    const pct = stars === 5 ? 78 : stars === 4 ? 18 : stars === 3 ? 3 : stars === 2 ? 1 : 0;
    return { stars, pct };
  });

  return (
    <div className="card" style={{ padding: 28 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <h3 style={{ fontSize: 22, fontWeight: 700 }}>Reviews</h3>
        <button className="btn btn-ghost btn-sm">See all {user.reviews}</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 32, marginBottom: 24, alignItems: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 56, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1 }}>{user.rating.toFixed(1)}</div>
          <StarRating value={user.rating} size={16} />
          <div style={{ fontSize: 13, color: 'var(--color-muted)', marginTop: 6 }}>{user.reviews} reviews</div>
        </div>
        <div>
          {dist.map(d => (
            <div key={d.stars} style={{ display: 'grid', gridTemplateColumns: '50px 1fr 36px', gap: 10, alignItems: 'center', marginBottom: 6 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>{d.stars} <Icon name="star" size={11} style={{ color: '#F5B528', fill: '#F5B528' }} /></span>
              <div style={{ height: 8, background: 'var(--color-surface-2)', borderRadius: 999, overflow: 'hidden' }}>
                <div style={{ width: `${d.pct}%`, height: '100%', background: 'var(--gradient-primary)', borderRadius: 999 }} />
              </div>
              <span style={{ fontSize: 12, color: 'var(--color-muted)', textAlign: 'right' }}>{d.pct}%</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {reviews.map(r => {
          const reviewer = window.SF_DATA.findUser(r.reviewerId);
          return (
            <div key={r.id} style={{ paddingTop: 16, borderTop: '1px solid var(--color-border)', display: 'flex', gap: 14 }}>
              <Avatar user={reviewer} size={40} />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
                  <div style={{ fontWeight: 600 }}>{reviewer.name}</div>
                  <span style={{ fontSize: 12, color: 'var(--color-muted)' }}>· {r.date}</span>
                  <StarRating value={r.rating} size={12} />
                </div>
                <p style={{ margin: 0, color: 'var(--color-ink-2)', lineHeight: 1.55 }}>{r.text}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const RequestModal = ({ listing, onClose }) => {
  const user = window.SF_DATA.findUser(listing.userId);
  const [step, setStep] = useState(1);
  const [skill, setSkill] = useState(window.SF_DATA.me.offers[0]);
  const [message, setMessage] = useState('');

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 300,
        background: 'rgba(20,19,43,0.55)',
        backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 20,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="fade-up"
        style={{
          background: 'var(--color-surface)', borderRadius: 20, width: '100%', maxWidth: 480,
          boxShadow: 'var(--shadow-lg)', overflow: 'hidden',
        }}
      >
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-primary-600)' }}>Request exchange</div>
            <div style={{ fontWeight: 700, fontSize: 17, marginTop: 2 }}>{step === 1 ? 'Pick what you will teach' : step === 2 ? 'Add a short message' : 'Request sent'}</div>
          </div>
          <button onClick={onClose} className="btn btn-ghost btn-sm btn-icon"><Icon name="x" size={18} /></button>
        </div>
        <div style={{ padding: 24 }}>
          {step === 3 ? (
            <div style={{ textAlign: 'center', padding: '12px 0 4px' }}>
              <div style={{
                width: 64, height: 64, borderRadius: 999, background: 'var(--color-success-bg)',
                color: 'var(--color-success)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: 16,
              }}><Icon name="check-check" size={28} /></div>
              <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Off it goes</h3>
              <p style={{ color: 'var(--color-muted)', lineHeight: 1.5 }}>
                {user.name} will see your request in their inbox. Most members respond within 36 hours.
              </p>
              <button className="btn btn-primary" style={{ marginTop: 20, width: '100%' }} onClick={onClose}>Got it</button>
            </div>
          ) : (
            <>
              <div style={{ background: 'var(--color-surface-2)', borderRadius: 12, padding: 14, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 12 }}>
                <Avatar user={user} size={40} />
                <div>
                  <div style={{ fontWeight: 600 }}>{user.name}</div>
                  <div style={{ fontSize: 13, color: 'var(--color-muted)' }}>{listing.title}</div>
                </div>
              </div>
              {step === 1 && (
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>You'll teach</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                    {window.SF_DATA.me.offers.map(s => (
                      <button
                        key={s}
                        onClick={() => setSkill(s)}
                        style={{
                          padding: '12px 14px', borderRadius: 10, textAlign: 'left',
                          background: skill === s ? 'var(--color-primary-50)' : 'white',
                          border: '1.5px solid ' + (skill === s ? 'var(--color-primary-500)' : 'var(--color-border-strong)'),
                          cursor: 'pointer', fontWeight: 600, fontSize: 14,
                          display: 'flex', alignItems: 'center', gap: 10,
                        }}
                      >
                        <span style={{
                          width: 18, height: 18, borderRadius: '50%',
                          border: '1.5px solid ' + (skill === s ? 'var(--color-primary-500)' : 'var(--color-border-strong)'),
                          background: skill === s ? 'var(--color-primary-500)' : 'var(--color-surface)',
                          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        }}>{skill === s && <span style={{ width: 8, height: 8, background: '#FFFFFF', borderRadius: '50%' }} />}</span>
                        {s}
                      </button>
                    ))}
                  </div>
                  <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setStep(2)}>
                    Continue <Icon name="arrow-right" size={14} />
                  </button>
                </div>
              )}
              {step === 2 && (
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Message to {user.name.split(' ')[0]}</div>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={`Hi ${user.name.split(' ')[0]} — I can offer ${skill} in exchange. I'm available evenings and weekends, online or in person if you're in London.`}
                    style={{
                      width: '100%', minHeight: 120, padding: 14, fontFamily: 'inherit', fontSize: 14,
                      border: '1px solid var(--color-border-strong)', borderRadius: 10,
                      resize: 'vertical', outline: 'none', color: 'var(--color-ink)',
                    }}
                  />
                  <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                    <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setStep(1)}>Back</button>
                    <button className="btn btn-primary" style={{ flex: 2 }} onClick={() => setStep(3)}>
                      Send request <Icon name="send" size={14} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const ListingDetailPage = ({ onNav, listingId }) => {
  const listing = window.SF_DATA.findListing(listingId) || window.SF_DATA.listings[0];
  const user = window.SF_DATA.findUser(listing.userId);
  const [showRequest, setShowRequest] = useState(false);

  return (
    <div style={{ background: 'var(--color-bg)', minHeight: '100vh' }}>
      <PublicNavbar onNav={onNav} />

      <div className="container" style={{ paddingTop: 24, paddingBottom: 64 }}>
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--color-muted)', marginBottom: 20 }}>
          <button onClick={() => onNav('browse')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', padding: 0, fontWeight: 500 }}>
            Browse
          </button>
          <Icon name="chevron-right" size={14} />
          <span>{window.SF_DATA.findCategory(listing.category).name}</span>
          <Icon name="chevron-right" size={14} />
          <span style={{ color: 'var(--color-ink)', fontWeight: 600 }}>{listing.title.slice(0, 40)}…</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.7fr) minmax(0, 1fr)', gap: 32, alignItems: 'flex-start' }} className="detail-grid">

          {/* Left column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div className="card" style={{ padding: 32 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                <CategoryBadge category={listing.category} size="lg" />
                <FormatBadge format={listing.format} />
                <span className="badge badge-lg" style={{ background: 'var(--color-surface-2)', color: 'var(--color-ink-2)' }}>
                  <Icon name="map-pin" size={12} /> {user.city}
                </span>
              </div>
              <h1 style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-0.025em', lineHeight: 1.15, marginBottom: 16 }}>
                {listing.title}
              </h1>
              <p style={{ fontSize: 17, color: 'var(--color-ink-2)', lineHeight: 1.6, margin: 0 }}>
                {listing.blurb} You'll get a structured plan after the first session, plus written notes you can refer back to. Sessions are 45–60 minutes, recorded if you want.
              </p>
              <hr className="rule" />
              <div style={{ marginBottom: 8, fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-muted)' }}>What I'm looking for in return</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {listing.looking.map(s => (
                  <span key={s} className="badge badge-lg" style={{ background: 'var(--color-primary-50)', color: 'var(--color-primary-700)' }}>
                    <Icon name="arrow-down-up" size={12} /> {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="card" style={{ padding: 32 }}>
              <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>Availability</h3>
              <p style={{ color: 'var(--color-muted)', marginBottom: 18 }}>Times are in {user.city.split(',')[0]} local. Pick any green slot when you request.</p>
              <AvailabilityGrid />
            </div>

            <ReviewsBlock user={user} listingId={listing.id} />
          </div>

          {/* Right sidebar */}
          <aside style={{ position: 'sticky', top: 132, display: 'flex', flexDirection: 'column', gap: 16 }} className="detail-side">
            <div className="card" style={{ padding: 24, overflow: 'hidden', position: 'relative' }}>
              <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, height: 90,
                background: 'var(--gradient-soft)',
              }} />
              <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 8, paddingTop: 28 }}>
                <Avatar user={user} size={80} ring />
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 20 }}>{user.name}</div>
                  <div style={{ fontSize: 13, color: 'var(--color-muted)' }}>Member since {user.member}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <StarRating value={user.rating} size={15} />
                  <span style={{ fontWeight: 700 }}>{user.rating.toFixed(1)}</span>
                  <span style={{ color: 'var(--color-muted)', fontSize: 13 }}>({user.reviews} reviews)</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, margin: '20px 0' }}>
                <div style={{ background: 'var(--color-surface-2)', borderRadius: 10, padding: 12, textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22 }}>{user.completion}%</div>
                  <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>Completion rate</div>
                </div>
                <div style={{ background: 'var(--color-surface-2)', borderRadius: 10, padding: 12, textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22 }}>{user.reviews}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>Exchanges</div>
                </div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-muted)', marginBottom: 8 }}>Skills offered</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {user.offers.map(s => (
                    <span key={s} className="badge" style={{ background: 'var(--color-success-bg)', color: '#0B7A57' }}>
                      <Icon name="check" size={11} strokeWidth={2.5} /> {s}
                    </span>
                  ))}
                </div>
              </div>
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-muted)', marginBottom: 8 }}>Skills wanted</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {user.wants.map(s => (
                    <span key={s} className="badge" style={{ background: 'var(--color-primary-50)', color: 'var(--color-primary-700)' }}>
                      <Icon name="target" size={11} /> {s}
                    </span>
                  ))}
                </div>
              </div>

              <button className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={() => setShowRequest(true)}>
                Request exchange <Icon name="arrow-right" size={16} />
              </button>
              <button className="btn btn-secondary" style={{ width: '100%', marginTop: 8 }}>
                <Icon name="message-circle" size={14} /> Message
              </button>
              <div style={{ textAlign: 'center', marginTop: 16 }}>
                <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-muted)', fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Icon name="flag" size={12} /> Report listing
                </button>
              </div>
            </div>

            <div className="card" style={{ padding: 20 }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-muted)', marginBottom: 12 }}>Safety</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { i: 'shield-check', t: 'Verified member', s: 'Email and ID confirmed' },
                  { i: 'star',         t: 'Top-rated mentor', s: 'Within top 10% this quarter' },
                  { i: 'clock',        t: 'Replies in ~4h', s: 'Avg over last 30 days' },
                ].map(x => (
                  <div key={x.t} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <span style={{
                      width: 32, height: 32, borderRadius: 8,
                      background: 'var(--color-primary-50)', color: 'var(--color-primary-700)',
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    }}><Icon name={x.i} size={14} /></span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{x.t}</div>
                      <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>{x.s}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>

      <FooterBlock />

      {showRequest && <RequestModal listing={listing} onClose={() => setShowRequest(false)} />}
    </div>
  );
};

window.ListingDetailPage = ListingDetailPage;
