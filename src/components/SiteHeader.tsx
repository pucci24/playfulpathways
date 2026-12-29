import useAuth from '../auth/useAuth'
import { KITE_JOIN_URL, KITE_URL } from '../lib/launch'

export function BrandMark() {
  return (
    <svg
      className="brand-mark"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M20 5.5c4.1 0 6.7 5.8 4.7 10.1 4.3-2 10.1.6 10.1 4.7s-5.8 6.7-10.1 4.7c2 4.3-.6 10.1-4.7 10.1s-6.7-5.8-4.7-10.1c-4.3 2-10.1-.6-10.1-4.7s5.8-6.7 10.1-4.7C13.3 11.3 15.9 5.5 20 5.5Z"
        fill="currentColor"
      />
      <circle cx="20" cy="20.3" r="3.3" fill="#FFFDF8" />
    </svg>
  )
}

export default function SiteHeader({
  activePage,
  showAdmin = false,
}: {
  activePage: 'home' | 'library' | 'therapist' | 'admin'
  showAdmin?: boolean
}) {
  const { user } = useAuth()
  const therapistPortalHref = user ? '#therapist/overview' : '#therapist/login'

  return (
    <header className="site-header">
      <a className="brand" href="#home" aria-label="Playful Pathways home">
        <BrandMark />
        <span>Playful Pathways</span>
      </a>
      <nav className="main-nav" aria-label="Main navigation">
        <a
          aria-current={activePage === 'home' ? 'page' : undefined}
          className={`nav-link${activePage === 'home' ? ' nav-link-active' : ''}`}
          href="#home"
        >
          Home
        </a>
        <a
          aria-current={activePage === 'library' ? 'page' : undefined}
          className={`nav-link${activePage === 'library' ? ' nav-link-active' : ''}`}
          href="#library"
        >
          Games Library
        </a>
        <a className="nav-link" href={KITE_URL}>
          Session Room
        </a>
        {showAdmin && (
          <a
            aria-label="Administrator dashboard"
            aria-current={activePage === 'admin' ? 'page' : undefined}
            className={`nav-link${activePage === 'admin' ? ' nav-link-active' : ''}`}
            href="#admin/overview"
          >
            Admin
          </a>
        )}
        <a
          aria-current={activePage === 'therapist' ? 'page' : undefined}
          className={`nav-link${activePage === 'therapist' ? ' nav-link-active' : ''}`}
          href={therapistPortalHref}
        >
          Therapist Portal
        </a>
      </nav>
      <a className="header-cta" href={KITE_JOIN_URL}>
        Join a session
      </a>
    </header>
  )
}
