import { useEffect, useMemo, useState } from 'react'
import { CITIES, EMAIL, OPERATOR, PHONE_DISPLAY, PHONE_TEL, SERVICES, SERVICE_OS_URL } from './fleet'
import { Icon } from './icons'
import { PROS } from './brand'
import {
  TIME_WINDOWS, buildBookingPayload, submitBooking, validateBooking,
  type Attribution, type BookingForm as BookingFormData,
} from './submit'

/* ─── Broward Appliance Pros (PT-826) ─────────────────────────────
   The professional-audience site on browardappliancepros.com:
   property managers, communities, businesses and trade partners.
   Black / green / white theme, shield badge, its own pages and nav.
   Bookings post to the same Top Speed Service OS intake as the
   residential fleet, tagged via browardappliancepros.com.
   No prices are published here; pricing is confirmed at booking. */

function navigate(path: string) {
  if (window.location.pathname !== path) {
    window.history.pushState({}, '', path)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }
}

function Link({ to, className, children }: { to: string; className?: string; children: React.ReactNode }) {
  return (
    <a href={to} className={className} onClick={(e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault(); navigate(to)
    }}>{children}</a>
  )
}

const TITLES: Record<string, string> = {
  '/': 'Broward Appliance Pros | Appliance Service for Property Managers, Businesses & Partners in Broward County, FL',
  '/property-managers': 'Property Managers | Broward Appliance Pros — Per-Unit Appliance Service Across Broward',
  '/commercial': 'Commercial & Business Accounts | Broward Appliance Pros',
  '/partners': 'Partner With Us | Broward Appliance Pros',
  '/services': 'Services for Pros | Broward Appliance Pros',
  '/areas-served': 'Areas Served | Broward Appliance Pros — 16 Broward County Cities',
  '/book': 'Book a Pro Service Call | Broward Appliance Pros',
}

function usePath(): string {
  const [path, setPath] = useState(() => window.location.pathname)
  useEffect(() => {
    const onPop = () => setPath(window.location.pathname)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  return path
}

function useSeo(path: string) {
  useEffect(() => {
    document.title = TITLES[path] || TITLES['/']
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = `${PROS.url}${path}`
  }, [path])
}

function useAttribution(): Attribution {
  return useMemo(() => {
    const p = new URLSearchParams(window.location.search)
    const a: Attribution = {}
    for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'gclid', 'fbclid', 'msclkid'] as const) {
      const v = p.get(k)
      if (v) a[k] = v
    }
    return a
  }, [])
}

const NAV = [
  { path: '/', label: 'Home' },
  { path: '/property-managers', label: 'Property Managers' },
  { path: '/commercial', label: 'Commercial' },
  { path: '/partners', label: 'Partners' },
  { path: '/services', label: 'Services' },
  { path: '/areas-served', label: 'Areas' },
]

function Header({ path }: { path: string }) {
  return (
    <>
      <div className="topbar">
        <div className="topbar-in">
          <span className="tb-item"><Icon name="pin" size={14} /> Broward County, FL — professional accounts</span>
          <span className="tb-item">Operated by {OPERATOR} · <a href={PHONE_TEL}>{PHONE_DISPLAY}</a></span>
        </div>
      </div>
      <header className="pros-header">
        <div className="header-in">
          <Link to="/" className="brand" aria-label="Broward Appliance Pros — home">
            <img className="brand-badge" src={PROS.badge} alt="Broward Appliance Pros shield badge" width={46} height={46} />
            <span>
              <span className="brand-name" style={{ color: '#ffffff', lineHeight: 1.05 }}>GET TOP <span style={{ color: '#e81111' }}>SPEED.</span></span>
              <span className="brand-sub" style={{ display: 'block', color: '#2bd47e', fontWeight: 700, textTransform: 'none', letterSpacing: '0.02em', fontSize: '0.8rem' }}>{PROS.name}</span>
              <span className="brand-sub" style={{ display: 'block', color: '#b9d9c2', fontWeight: 400, textTransform: 'none', letterSpacing: '0.02em', fontSize: '0.72rem' }}>For property managers, businesses &amp; partners.</span>
            </span>
          </Link>
          <nav className="main pros-nav" aria-label="Pros main">
            {NAV.map((n) => (
              <Link key={n.path} to={n.path} className={path === n.path ? 'on' : ''}>{n.label}</Link>
            ))}
          </nav>
          <div className="header-cta">
            <a className="btn-pros-ghost" href={PHONE_TEL}><Icon name="phone" size={16} /> {PHONE_DISPLAY}</a>
            <Link to="/book" className="btn-pros">Book a Pro Call</Link>
          </div>
        </div>
        <div className="mobile-nav pros-nav" aria-label="Pros mobile">
          {NAV.map((n) => (
            <Link key={n.path} to={n.path} className={path === n.path ? 'on' : ''}>{n.label}</Link>
          ))}
          <Link to="/book">Book</Link>
        </div>
      </header>
    </>
  )
}

function Footer() {
  return (
    <footer className="pros-footer">
      <div className="wrap footer-in">
        <div className="footer-brand">
          <Link to="/" className="brand">
            <img className="brand-badge" src={PROS.badge} alt="Broward Appliance Pros shield badge" width={40} height={40} />
            <span>
              <span className="brand-name" style={{ color: '#fff' }}>Broward Appliance<br />Pros</span>
              <span className="brand-sub" style={{ color: '#2bd47e' }}>Operated by {OPERATOR}</span>
            </span>
          </Link>
          <p>The professional side of the {OPERATOR} fleet. Every request books into Top Speed Service OS, where Service Setters confirm each job by phone before a technician is dispatched.</p>
          <p><a href={PHONE_TEL}>{PHONE_DISPLAY}</a> · <a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
        </div>
        <div>
          <h4>For pros</h4>
          <ul>
            <li><Link to="/property-managers">Property managers</Link></li>
            <li><Link to="/commercial">Commercial &amp; business</Link></li>
            <li><Link to="/partners">Partner with us</Link></li>
            <li><Link to="/book">Book a pro call</Link></li>
          </ul>
        </div>
        <div>
          <h4>Services</h4>
          <ul>
            {SERVICES.slice(0, 5).map((s) => <li key={s.id}>{s.name}</li>)}
            <li><Link to="/services">All services</Link></li>
          </ul>
        </div>
        <div>
          <h4>System</h4>
          <ul>
            <li><a href={SERVICE_OS_URL} target="_blank" rel="noreferrer">Top Speed Service OS</a></li>
            <li><a href="https://browardapplianceservice.com">Broward Appliance Services — residential</a></li>
            <li><Link to="/areas-served">All 16 cities</Link></li>
          </ul>
        </div>
      </div>
      <div className="wrap footer-base">
        <span>© {new Date().getFullYear()} {OPERATOR} — {PROS.name}. No prices are published on this site; pricing is confirmed when you book.</span>
      </div>
    </footer>
  )
}

function Home() {
  return (
    <>
      <section className="pros-hero">
        <div className="wrap">
          <span className="pros-chip"><Icon name="shield" size={15} /> The pro desk of {OPERATOR} in Broward County</span>
          <h1>Appliance service built<br />for <span className="g">professionals.</span></h1>
          <p className="lede">One number, one system, every unit on your books. Property managers, communities, businesses and trade partners across 16 Broward cities book through Broward Appliance Pros — and every job lands in Top Speed Service OS, confirmed by phone before dispatch.</p>
          <div style={{ display: 'flex', gap: '.7rem', flexWrap: 'wrap', marginTop: '1.2rem' }}>
            <Link to="/book" className="btn-pros"><Icon name="calendar" size={16} /> Book a pro service call</Link>
            <a className="btn-pros-ghost" href={PHONE_TEL}><Icon name="phone" size={16} /> {PHONE_DISPLAY}</a>
          </div>
        </div>
      </section>
      <section className="pros-section">
        <div className="wrap">
          <h2>Who we serve</h2>
          <p className="muted">Three professional audiences, one dispatch system.</p>
          <div className="pros-grid mt">
            <div className="pros-card">
              <Icon name="layers" size={26} />
              <h3>Property Managers</h3>
              <p>Per-unit appliance service for rentals, condos and portfolios — tenant-friendly scheduling, a written quote before work starts, and a record for every unit.</p>
              <Link to="/property-managers" className="card-link">Property manager desk <Icon name="arrow" size={15} /></Link>
            </div>
            <div className="pros-card">
              <Icon name="grid" size={26} />
              <h3>Commercial &amp; Business</h3>
              <p>Restaurants, offices, laundromats and facilities — commercial appliance faults handled by the Top Speed team, with the dedicated commercial portal one click away.</p>
              <Link to="/commercial" className="card-link">Business accounts <Icon name="arrow" size={15} /></Link>
            </div>
            <div className="pros-card">
              <Icon name="wrench" size={26} />
              <h3>Trade Partners</h3>
              <p>Realtors, home-warranty desks, HOAs and community managers: route appliance work to a local team that answers, books and reports back through one system.</p>
              <Link to="/partners" className="card-link">Partner with us <Icon name="arrow" size={15} /></Link>
            </div>
          </div>
        </div>
      </section>
      <section className="pros-section">
        <div className="wrap">
          <h2>How a pro call runs</h2>
          <div className="pros-grid mt">
            <div className="pros-card"><Icon name="chat" size={24} /><h3>1 · You send the request</h3><p>Book online or call {PHONE_DISPLAY}. Tell us the property, the unit and the appliance problem.</p></div>
            <div className="pros-card"><Icon name="phone" size={24} /><h3>2 · A Setter confirms by phone</h3><p>Every booking is confirmed by a human Service Setter before dispatch — access notes, gate codes and tenant contact are captured up front.</p></div>
            <div className="pros-card"><Icon name="check" size={24} /><h3>3 · Quote first, then work</h3><p>No work starts without an approved written quote. The job record — diagnosis, quote, outcome — stays in Service OS for your files.</p></div>
          </div>
        </div>
      </section>
      <section className="pros-section">
        <div className="wrap">
          <h2>Full appliance coverage</h2>
          <p className="muted">The same ten services as the residential fleet, run on pro accounts.</p>
          <div className="pros-grid mt">
            {SERVICES.map((s) => (
              <div className="pros-card" key={s.id}>
                <Icon name={s.icon} size={24} />
                <h3>{s.name}</h3>
                <p>{s.tagline}</p>
              </div>
            ))}
          </div>
          <p className="mt"><Link to="/book" className="btn-pros">Book a pro service call</Link></p>
        </div>
      </section>
    </>
  )
}

function AudiencePage({ kind }: { kind: 'pm' | 'commercial' | 'partners' }) {
  const content = {
    pm: {
      h: 'Property Managers',
      lede: 'Appliance trouble is a tenant-relations problem before it is a mechanical one. Broward Appliance Pros gives your team one desk for every unit you manage in Broward County.',
      points: [
        ['Per-unit records', 'Every request is tied to the property and unit, so repeat faults and warranty history are never a guessing game.'],
        ['Tenant-friendly flow', 'We confirm by phone and schedule around your tenant — access instructions are captured on the booking, not rediscovered at the door.'],
        ['Written quote before work', 'Your approval comes first. No technician starts a repair without a written quote your team has seen.'],
        ['Portfolio-wide coverage', 'All 16 Broward cities, all ten appliance services, one number: ' + PHONE_DISPLAY + '.'],
      ],
    },
    commercial: {
      h: 'Commercial & Business Accounts',
      lede: 'A dead cooler, washer or oven costs a business money by the hour. Business accounts book through the Pros desk and are worked by the Top Speed commercial team.',
      points: [
        ['Business-first intake', 'Tell us the site, the equipment and the impact — the request is tagged as a business account from the first call.'],
        ['Written quote before work', 'Commercial work is priced by written quote, approved by you before anything starts.'],
        ['Dedicated commercial portal', 'For full commercial programs, the Top Speed commercial door is Appliance Pro at appliancepro.net — this desk routes you there or books you directly.'],
        ['One system of record', 'Every visit is recorded in Top Speed Service OS, so your facilities file is complete.'],
      ],
    },
    partners: {
      h: 'Partner With Us',
      lede: 'If your clients, residents or members need appliance work in Broward County, partner with the local team that runs on a real service system.',
      points: [
        ['Realtors & closing desks', 'Pre-listing and post-closing appliance issues handled fast, with paperwork your file can keep.'],
        ['HOAs & community managers', 'A single service contact for the whole community — common-area and in-unit requests, one number.'],
        ['Home-warranty & service desks', 'Overflow and local-fulfilment capacity across 16 Broward cities, reported back through Service OS.'],
        ['Start with a call', 'Partnership terms are agreed personally — call ' + PHONE_DISPLAY + ' and ask for the Pros desk.'],
      ],
    },
  }[kind]
  return (
    <>
      <section className="pros-hero">
        <div className="wrap">
          <h1>{content.h}</h1>
          <p className="lede">{content.lede}</p>
          <div style={{ display: 'flex', gap: '.7rem', flexWrap: 'wrap', marginTop: '1.2rem' }}>
            <Link to="/book" className="btn-pros"><Icon name="calendar" size={16} /> Book a pro service call</Link>
            <a className="btn-pros-ghost" href={PHONE_TEL}><Icon name="phone" size={16} /> {PHONE_DISPLAY}</a>
          </div>
        </div>
      </section>
      <section className="pros-section">
        <div className="wrap">
          <div className="pros-grid">
            {content.points.map(([t, d]) => (
              <div className="pros-card" key={t}><Icon name="shield" size={22} /><h3>{t}</h3><p>{d}</p></div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

function ServicesPage() {
  return (
    <section className="pros-section">
      <div className="wrap">
        <h2>Services for pro accounts</h2>
        <p className="muted">Ten appliance services, available on every pro account across Broward County.</p>
        <div className="pros-grid mt">
          {SERVICES.map((s) => (
            <div className="pros-card" key={s.id}>
              <Icon name={s.icon} size={24} />
              <h3>{s.name}</h3>
              <p>{s.intro}</p>
              <Link to="/book" className="card-link">Book this service <Icon name="arrow" size={15} /></Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function AreasPage() {
  return (
    <section className="pros-section">
      <div className="wrap">
        <h2>Areas served — 16 Broward cities</h2>
        <p className="muted">Pro accounts are covered in every city the fleet serves.</p>
        <div className="pros-grid mt">
          {CITIES.map((c) => (
            <div className="pros-card" key={c.id}>
              <Icon name="pin" size={22} />
              <h3>{c.name}</h3>
              <p>{c.blurb}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function BookPage() {
  const attribution = useAttribution()
  const [form, setForm] = useState<BookingFormData>({ name: '', phone: '', service: '', appliance: '', problem: '', city: '', zip: '', window: 'First available' })
  const [company, setCompany] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const set = (k: keyof BookingFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const err = validateBooking(form)
    if (err) { setState('error'); setMessage(err); return }
    setState('sending'); setMessage('')
    const proForm = { ...form, problem: `[PROS ACCOUNT${company.trim() ? ` — ${company.trim()}` : ''}] ${form.problem.trim()}` }
    try {
      const { reference } = await submitBooking(buildBookingPayload(proForm, attribution, '/book', PROS.bookingVia))
      setState('done')
      setMessage(`Request received — reference ${reference}. A Service Setter will confirm by phone before dispatch.`)
    } catch (ex) {
      setState('error')
      setMessage(ex instanceof Error ? ex.message : 'Your request did not go through — nothing was submitted.')
    }
  }
  return (
    <section className="pros-section">
      <div className="wrap" style={{ maxWidth: 760 }}>
        <h2>Book a pro service call</h2>
        <p className="muted">Requests land in Top Speed Service OS, tagged as a Broward Appliance Pros account. A Setter confirms every booking by phone. No prices are published here; pricing is confirmed at booking, and no work starts without your approved written quote.</p>
        <form className="pros-form mt" onSubmit={submit}>
          <div className="f"><label htmlFor="p-name">Your name</label><input id="p-name" value={form.name} onChange={set('name')} autoComplete="name" /></div>
          <div className="f"><label htmlFor="p-company">Company / community (optional)</label><input id="p-company" value={company} onChange={(e) => setCompany(e.target.value)} autoComplete="organization" /></div>
          <div className="f"><label htmlFor="p-phone">Phone — we confirm by phone</label><input id="p-phone" value={form.phone} onChange={set('phone')} autoComplete="tel" inputMode="tel" /></div>
          <div className="f"><label htmlFor="p-service">Service needed</label>
            <select id="p-service" value={form.service} onChange={set('service')}>
              <option value="">Choose a service…</option>
              {SERVICES.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
            </select></div>
          <div className="f"><label htmlFor="p-appliance">Appliance detail (brand / unit, optional)</label><input id="p-appliance" value={form.appliance} onChange={set('appliance')} /></div>
          <div className="f"><label htmlFor="p-city">City</label>
            <select id="p-city" value={form.city} onChange={set('city')}>
              <option value="">Choose a city…</option>
              {CITIES.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select></div>
          <div className="f"><label htmlFor="p-zip">ZIP code (property address ZIP)</label><input id="p-zip" value={form.zip} onChange={set('zip')} inputMode="numeric" /></div>
          <div className="f"><label htmlFor="p-problem">What is the problem? Add unit / access notes here.</label><textarea id="p-problem" rows={4} value={form.problem} onChange={set('problem')} /></div>
          <div className="f"><label htmlFor="p-window">Preferred window</label>
            <select id="p-window" value={form.window} onChange={set('window')}>
              {TIME_WINDOWS.map((w) => <option key={w} value={w}>{w}</option>)}
            </select></div>
          {message && <p className={state === 'done' ? 'ok' : 'err'} role="status" style={{ margin: '.6rem 0', padding: '.6rem .8rem', borderRadius: 8, background: state === 'done' ? '#0d3319' : '#3d1113', color: '#fff' }}>{message}</p>}
          <button className="btn-pros" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send pro service request'}</button>
          <p className="fineprint" style={{ color: '#9db8a6', marginTop: '.7rem' }}>Prefer to talk? Call <a href={PHONE_TEL}>{PHONE_DISPLAY}</a>.</p>
        </form>
      </div>
    </section>
  )
}

export default function ProsApp() {
  const path = usePath()
  useSeo(path)
  return (
    <div className="pros-shell">
      <Header path={path} />
      <main>
        {path === '/' && <Home />}
        {path === '/property-managers' && <AudiencePage kind="pm" />}
        {path === '/commercial' && <AudiencePage kind="commercial" />}
        {path === '/partners' && <AudiencePage kind="partners" />}
        {path === '/services' && <ServicesPage />}
        {path === '/areas-served' && <AreasPage />}
        {path === '/book' && <BookPage />}
        {!['/', '/property-managers', '/commercial', '/partners', '/services', '/areas-served', '/book'].includes(path) && (
          <section className="pros-section"><div className="wrap">
            <h2>That page lives on the residential site</h2>
            <p className="muted">Service and city pages run on <a href="https://browardapplianceservice.com">Broward Appliance Services</a>. For pro accounts, start at <Link to="/book">book a pro call</Link>.</p>
          </div></section>
        )}
      </main>
      <Footer />
    </div>
  )
}
