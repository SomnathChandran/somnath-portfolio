import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowDownRight,
  ArrowUp,
  ArrowUpRight,
  FileText,
  MapPin,
  Menu,
  Moon,
  Pause,
  Play,
  Sun,
  X,
} from 'lucide-react'
import { contacts, profile, skills, roles, type Project } from './profile'
import { Details } from './components/Details'
import { Work } from './components/Projects'
import Starfield from './components/Starfield'
import './styles.css'

const links = ['Home', 'Experience', 'Work', ...(contacts.length ? ['Contact'] : [])]
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
function Header({ moving, toggleMotion }: { moving: boolean; toggleMotion: () => void }) {
  const [light, setLight] = useState(document.documentElement.dataset.theme === 'light')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('Home')
  const navToggle = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)
  useEffect(() => {
    const anchors = links.map((label) => document.getElementById(label.toLowerCase())!)
    const update = () => {
      const bottom = document.documentElement.scrollHeight - innerHeight
      const current = anchors.filter((el) => el.getBoundingClientRect().top <= 115).length - 1
      const atEnd = scrollY > 0 && scrollY >= bottom - 2
      const hash = location.hash.slice(1)
      // The final two sections can share a scroll position on large screens.
      const index = atEnd && hash !== 'work' ? links.length - 1 : atEnd ? 2 : Math.max(0, current)
      setActive(links[index])
      header.current?.classList.toggle('stuck', scrollY > 12)
      header.current?.style.setProperty(
        '--progress',
        String(Math.max(0, Math.min(1, scrollY / Math.max(1, bottom)))),
      )
    }
    if (open) header.current?.querySelector<HTMLAnchorElement>('nav a')?.focus({ preventScroll: true })
    const dismiss = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        setOpen(false)
        navToggle.current?.focus()
      }
    }
    const outside = (e: Event) => {
      if (!header.current?.contains(e.target as Node)) setOpen(false)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    window.addEventListener('hashchange', update)
    document.addEventListener('keydown', dismiss)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.removeEventListener('hashchange', update)
      document.removeEventListener('keydown', dismiss)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open])
  const theme = () => {
    const next = light ? 'dark' : 'light'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem('sa.theme', next)
    } catch {
      /* Storage is optional. */
    }
    setLight(!light)
  }
  const themeAction = 'Switch to ' + (light ? 'dark' : 'light') + ' theme'
  const motionAction = moving ? 'Pause animation' : 'Enable animation'
  return (
    <header ref={header} className={open ? 'expanded' : ''}>
      <div className="wrap nav-row">
        <a className="brand" href="#home" onClick={() => setOpen(false)} aria-label="Somnath A, home">
          SA<span>.</span>
        </a>
        <nav aria-label="Main" id="main-nav" className={open ? 'open' : ''}>
          {links.map((label) => (
            <a
              key={label}
              href={'#' + label.toLowerCase()}
              onClick={() => setOpen(false)}
              aria-current={active === label ? 'location' : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="tools">
          <button
            className="circle"
            title={motionAction}
            aria-label={motionAction}
            onClick={toggleMotion}
          >
            {moving ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <button className="circle" title={themeAction} aria-label={themeAction} onClick={theme}>
            {light ? <Moon size={19} /> : <Sun size={20} />}
          </button>
          {contacts.length > 0 && (
            <a href="#contact" className="btn talk" onClick={() => setOpen(false)}>
              Let’s talk <ArrowUpRight size={17} />
            </a>
          )}
          <button
            className="circle menu"
            ref={navToggle}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="main-nav"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
    </header>
  )
}
function Portrait() {
  return (
    <div className="portrait" aria-hidden="true">
      <div className="sun-disc" />
      <svg className="orbit" viewBox="0 0 500 500" fill="none">
        <defs>
          <linearGradient id="arc" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop stopColor="#fff4d7" />
            <stop offset="1" stopColor="#ffb970" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M66 368A192 192 0 0 1 220 45" stroke="url(#arc)" strokeWidth="1.1" />
        <path
          className="glint"
          fill="#ffedcf"
          d="M0 -18Q2 -2 17 0Q2 2 0 18Q-2 2 -17 0Q-2 -2 0 -18Z"
          transform="translate(91 87)"
        />
      </svg>
      <img width="1254" height="1254" alt="" fetchPriority="high" src={profile.portrait} />
    </div>
  )
}
function App() {
  const [moving, setMoving] = useState(!reduced.matches)
  const [panel, setPanel] = useState<Project | 'resume' | null>(null)
  useEffect(() => {
    const change = () => setMoving(!reduced.matches)
    reduced.addEventListener('change', change)
    return () => reduced.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    document.documentElement.dataset.motion = moving ? 'on' : 'off'
  }, [moving])
  return (
    <>
      <a className="skip" href="#home">
        Skip to content
      </a>
      <Header moving={moving} toggleMotion={() => setMoving(!moving)} />
      <main>
        <section id="home" className="hero" tabIndex={-1}>
          <Starfield moving={moving} />
          <div className="wrap hero-grid">
            <div className="intro">
              <p className="kicker">Hello, I’m</p>
              <h1>
                {profile.name}
                <span>.</span>
              </h1>
              <p className="headline">{profile.headline}</p>
              <p className="body-copy">{profile.introduction}</p>
              <div className="actions">
                <a className="btn primary" href="#work">
                  View my work <ArrowDownRight size={18} />
                </a>
                <button className="btn ghost" aria-haspopup="dialog" onClick={() => setPanel('resume')}>
                  <FileText size={17} />
                  Résumé
                </button>
              </div>
              <p className="location">
                <MapPin size={16} />
                {profile.location}
              </p>
            </div>
            <Portrait />
          </div>
        </section>
        <section className="skills" aria-label="Technologies">
          <ul className="wrap">
            {skills.map((s) => (
              <li key={s.label}>
                <img src={s.icon} alt="" />
                {s.label}
              </li>
            ))}
          </ul>
        </section>
        <section id="experience" className="experience wrap">
          <div>
            <p className="kicker">Experience</p>
            <h2>
              From code to
              <br />
              client conversations<span>.</span>
            </h2>
          </div>
          <ol>
            {roles.map((r) => (
              <li key={r.company}>
                <p className="when">{r.when}</p>
                <h3>{r.role}</h3>
                <p className="company">{r.company}</p>
                <p className="summary">{r.summary}</p>
              </li>
            ))}
          </ol>
        </section>
        <Work open={setPanel} />
      </main>
      <footer id="contact" tabIndex={-1}>
        <div className="wrap footer-row">
          {contacts.length ? (
            <>
              <h2>
                Let’s talk<span>.</span>
              </h2>
              <div className="social">
                {contacts.map((c) => (
                  <a key={c.label} href={c.url}>
                    {c.label}
                    <ArrowUpRight size={16} />
                  </a>
                ))}
              </div>
            </>
          ) : (
            <div>
              <strong>
                {profile.name}
                <span>.</span>
              </strong>
              <p>{profile.location}</p>
            </div>
          )}
          <a className="back" href="#home">
            Back to top <ArrowUp size={16} />
          </a>
        </div>
      </footer>
      {panel && <Details item={panel} close={() => setPanel(null)} />}
    </>
  )
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
