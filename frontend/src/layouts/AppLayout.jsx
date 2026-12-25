import { useEffect, useState } from 'react'

import {
  BellIcon,
  BrandLogo,
  MenuIcon,
  MoonIcon,
  NavIcon,
  PlayIcon,
  SearchIcon,
  SunIcon,
} from '../components/Icons'
import QuickSearchModal from '../components/QuickSearchModal'
import { getDashboardOverview } from '../services/api'

function healthLabel(health) {
  if (health.status === 'success') {
    return health.data?.database === 'connected'
      ? 'System online · DB ready'
      : 'Backend online · DB degraded'
  }
  if (health.status === 'error') return 'Backend unreachable'
  return 'Checking backend…'
}

function healthTone(health) {
  if (health.status === 'success') {
    return health.data?.database === 'connected' ? 'ok' : 'warn'
  }
  return health.status === 'error' ? 'error' : 'warn'
}

function formattedToday() {
  try {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date())
  } catch {
    return ''
  }
}

function readInitialTheme() {
  try {
    const saved = localStorage.getItem('xfactor-theme')
    if (saved === 'dark' || saved === 'light') return saved
  } catch {
    // ignore storage errors
  }
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
}

export default function AppLayout({ pages, page, onNavigate, onOpenThread, health, children }) {
  const [navOpen, setNavOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [pendingCount, setPendingCount] = useState(0)
  const [theme, setTheme] = useState(readInitialTheme)
  const current = pages.find((item) => item.id === page)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem('xfactor-theme', theme)
    } catch {
      // ignore storage errors
    }
  }, [theme])

  // Keyboard shortcut: Cmd+K / Ctrl+K opens quick search
  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Gently poll awaiting_approval count for the live badge
  useEffect(() => {
    let cancelled = false
    async function pollCounts() {
      try {
        const res = await getDashboardOverview()
        if (!cancelled) {
          setPendingCount(Number(res?.counts?.awaiting_approval) || 0)
        }
      } catch {
        // Advisory badge; ignore transient errors.
      }
    }
    pollCounts()
    const timer = setInterval(pollCounts, 10000)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [])

  function navigate(id) {
    onNavigate(id)
    setNavOpen(false)
  }

  return (
    <div className="shell">
      {navOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation"
          onClick={() => setNavOpen(false)}
        />
      )}

      <aside className={`sidebar ${navOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__brand" onClick={() => navigate('overview')}>
          <span className="sidebar__mark">
            <BrandLogo size={32} />
          </span>
          <span className="sidebar__brand-text">
            <strong>X FACTOR</strong>
            <small>Resilience Hub</small>
          </span>
        </div>

        <nav className="nav" aria-label="Dashboard sections">
          {pages.map((item) => {
            const active = page === item.id
            return (
              <button
                key={item.id}
                type="button"
                className={`nav__item ${active ? 'nav__item--active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => navigate(item.id)}
              >
                <span className="nav__icon">
                  <NavIcon id={item.id} size={18} />
                </span>
                <span className="nav__text">
                  <strong>{item.label}</strong>
                  {item.id === 'approvals' && pendingCount > 0 && (
                    <span className="nav__badge" aria-label={`${pendingCount} awaiting approval`}>
                      {pendingCount}
                    </span>
                  )}
                </span>
              </button>
            )
          })}
        </nav>

        <div className="sidebar__footer">
          <div className="sidebar__system">
            <div className="sidebar__health">
              <span className={`dot dot--${healthTone(health)}`} />
              <strong>{healthLabel(health)}</strong>
            </div>
            <span className="sidebar__meta">Gemini AI · Deterministic Engine</span>
          </div>

          <div className="theme-switch" role="group" aria-label="Color theme">
            <button
              type="button"
              className={`theme-switch__btn ${theme === 'light' ? 'theme-switch__btn--active' : ''}`}
              aria-pressed={theme === 'light'}
              onClick={() => setTheme('light')}
            >
              <SunIcon size={14} />
              <span>Light</span>
            </button>
            <button
              type="button"
              className={`theme-switch__btn ${theme === 'dark' ? 'theme-switch__btn--active' : ''}`}
              aria-pressed={theme === 'dark'}
              onClick={() => setTheme('dark')}
            >
              <MoonIcon size={14} />
              <span>Dark</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="shell__main">
        <header className="topbar">
          <button
            type="button"
            className="icon-btn topbar__menu"
            aria-label="Toggle navigation"
            onClick={() => setNavOpen((open) => !open)}
          >
            <MenuIcon size={18} />
          </button>

          <div className="topbar__title">
            <h1>{page === 'overview' ? 'Welcome back, Control Tower' : current?.label ?? 'X FACTOR'}</h1>
            <span className="topbar__date">
              {page === 'overview' ? formattedToday() : current?.hint ?? 'Agentic supply chain resilience'}
            </span>
          </div>

          <div className="topbar__actions">
            <button
              type="button"
              className="icon-btn"
              title="Quick search (Cmd+K)"
              aria-label="Quick search"
              onClick={() => setSearchOpen(true)}
            >
              <SearchIcon size={18} />
            </button>

            <button
              type="button"
              className="icon-btn"
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
            >
              {theme === 'light' ? <MoonIcon size={18} /> : <SunIcon size={18} />}
            </button>

            <button
              type="button"
              className="icon-btn icon-btn--badge"
              title="Open Approval Center"
              aria-label="Open Approval Center"
              onClick={() => navigate('approvals')}
            >
              <BellIcon size={18} />
              {pendingCount > 0 && <span className="icon-btn__count">{pendingCount}</span>}
            </button>

            <button
              type="button"
              className="cta-pill"
              onClick={() => navigate(page === 'overview' ? 'shipments' : 'overview')}
            >
              <PlayIcon size={13} />
              <span>{page === 'overview' ? 'New Disruption' : 'Go to Overview'}</span>
            </button>
          </div>
        </header>

        <main className="content">{children}</main>

        <footer className="footer">
          <span>X FACTOR · SAP Resilient Supply Chains Hackathon</span>
          <span>Simulated integrations are always clearly labelled</span>
        </footer>
      </div>

      <QuickSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        pages={pages}
        onNavigate={navigate}
        onOpenThread={onOpenThread}
      />
    </div>
  )
}
