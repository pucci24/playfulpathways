import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import useAuth from './auth/useAuth'
import AdminLayout, {
  type AdminSection,
} from './components/admin/AdminLayout'
import SiteHeader, { BrandMark } from './components/SiteHeader'
import AdminGameListPage, {
  type AdminGameListView,
} from './pages/admin/AdminGameListPage'
import AdminGamePreviewPage from './pages/admin/AdminGamePreviewPage'
import AdminOverviewPage from './pages/admin/AdminOverviewPage'
import AdminSettingsPage from './pages/admin/AdminSettingsPage'
import GameEditorPage from './pages/admin/GameEditorPage'
import GameDetailsPage from './pages/GameDetailsPage'
import GamesLibraryPage from './pages/GamesLibraryPage'
import HomePage from './pages/HomePage'
import type { TherapistAccessMode } from './pages/TherapistAccessPage'
import TherapistPortalPage, {
  type TherapistPortalSection,
} from './pages/TherapistPortalPage'
import { currentGameId } from './data/games'
import useGameStore from './hooks/useGameStore'
import {
  getAllowedStatusTransitions,
  getApprovedGames,
  type GameStatus,
  type TherapeuticGame,
} from './types/game'
import { launchHref } from './lib/launch'
import './App.css'
import './styles/Library.css'
import './styles/Admin.css'
import './styles/PhaseFour.css'
import './styles/VisualRefresh.css'
import './styles/Activities.css'

const EmotionExplorerPage = lazy(() => import('./games/emotion-explorer/EmotionExplorerPage'))
const TherapistAccessPage = lazy(() => import('./pages/TherapistAccessPage'))

type Route =
  | { page: 'home' }
  | { page: 'library' }
  | { page: 'details'; gameId: string }
  | { page: 'player'; gameId: string }
  | { page: 'therapistAccess'; mode: TherapistAccessMode }
  | { page: 'therapistPortal'; section: TherapistPortalSection }
  | { page: 'admin'; section: AdminSection }
  | { page: 'adminEditor'; gameId?: string }
  | { page: 'adminPreview'; gameId: string }
  | { page: 'notFound' }

const adminSections: AdminSection[] = [
  'overview',
  'library',
  'create',
  'pending',
  'approved',
  'archived',
  'settings',
]

function parseRoute(hash: string): Route {
  const [path] = hash.replace(/^#/, '').split('?')
  const [page, section, gameId] = (path || 'home').split('/')

  if (page === 'home') return { page: 'home' }
  if (page === 'library' || page === 'games') return { page: 'library' }
  if (page === 'game' && section) return { page: 'details', gameId: currentGameId(section) }
  if (page === 'play' && section) return { page: 'player', gameId: currentGameId(section) }
  if (page === 'emotion-explorer') return { page: 'player', gameId: 'emotion-explorer' }
  if (page === 'therapist') {
    if (
      section === 'login' ||
      section === 'register' ||
      section === 'recover'
    ) {
      return { page: 'therapistAccess', mode: section }
    }
    const sections: TherapistPortalSection[] = [
      'overview',
      'games',
      'favorites',
      'sessions',
      'settings',
    ]
    const portalSection = sections.find((item) => item === section) || 'overview'
    return { page: 'therapistPortal', section: portalSection }
  }
  if (page === 'admin') {
    const adminPage = section || 'overview'
    if (adminPage === 'create') return { page: 'adminEditor' }
    if (adminPage === 'edit' && gameId) {
      return { page: 'adminEditor', gameId }
    }
    if (adminPage === 'preview' && gameId) {
      return { page: 'adminPreview', gameId }
    }
    const knownSection = adminSections.find(
      (item) => item === adminPage,
    )
    if (knownSection) return { page: 'admin', section: knownSection }
  }
  return { page: 'notFound' }
}

/** Kite has its own page, so playing one of its activities means going there. */
function OpenInKite({ href }: { href: string }) {
  useEffect(() => { window.location.replace(href) }, [href])
  return <p className="page-container"><a href={href}>Open the activity</a></p>
}

function SiteFooter() {
  return (
    <footer className="site-footer">
      <a className="brand footer-brand" href="#home">
        <BrandMark />
        <span>Playful Pathways</span>
      </a>
      <p>A gentle space for play, reflection, and connection.</p>
      <a className="footer-top-link" href="#home">
        Back to top ↑
      </a>
    </footer>
  )
}

function NotFoundPage() {
  return (
    <section className="not-found-page page-container">
      <p className="eyebrow">Let&apos;s find another path</p>
      <h1>We couldn&apos;t find that page.</h1>
      <p className="page-intro">
        The link may be out of date.
      </p>
      <a className="primary-button" href="#library">
        Browse the library <span aria-hidden="true">→</span>
      </a>
    </section>
  )
}

function AdminNotFoundPage() {
  return (
    <div className="admin-empty-state">
      <span aria-hidden="true">✿</span>
      <h2>Game not found</h2>
      <p>It may have been removed from this browser.</p>
      <a className="admin-secondary-button" href="#admin/library">
        Return to game library
      </a>
    </div>
  )
}

function getAdminSection(route: Route, game?: TherapeuticGame): AdminSection {
  if (route.page === 'admin') return route.section
  if (route.page === 'adminEditor' && !route.gameId) return 'create'
  if (game?.status === 'pending-review') return 'pending'
  if (game?.status === 'approved') return 'approved'
  if (game?.status === 'archived') return 'archived'
  return 'library'
}

function getListView(section: AdminSection): AdminGameListView {
  if (
    section === 'pending' ||
    section === 'approved' ||
    section === 'archived'
  ) {
    return section === 'pending' ? 'pending-review' : section
  }
  return 'all'
}

function App() {
  const {
    games,
    updateGames,
    storageError,
    canExportLocalCatalog,
  } = useGameStore()
  const {
    user,
    profile,
    loading: authLoading,
    profileError,
  } = useAuth()
  const [route, setRoute] = useState<Route>(() =>
    parseRoute(window.location.hash),
  )

  useEffect(() => {
    const updateRoute = () => {
      const next = parseRoute(window.location.hash)
      // In-page links on the home page (#how-it-works) aren't pages of their own.
      if (next.page === 'notFound' && document.getElementById(window.location.hash.slice(1))) return
      setRoute(next)
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    window.addEventListener('hashchange', updateRoute)
    return () => window.removeEventListener('hashchange', updateRoute)
  }, [])

  const isAdminRoute =
    route.page === 'admin' ||
    route.page === 'adminEditor' ||
    route.page === 'adminPreview'
  const game =
    'gameId' in route
      ? (isAdminRoute ? games : getApprovedGames(games)).find((item) => item.id === route.gameId)
      : undefined
  const activePage =
    route.page === 'home'
      ? 'home'
      : route.page === 'therapistAccess' || route.page === 'therapistPortal'
        ? 'therapist'
        : isAdminRoute
          ? 'admin'
          : 'library'

  const saveGame = (gameToSave: TherapeuticGame) => {
    updateGames((currentGames) => {
      const alreadyExists = currentGames.some(
        (item) => item.id === gameToSave.id,
      )
      return alreadyExists
        ? currentGames.map((item) =>
            item.id === gameToSave.id ? gameToSave : item,
          )
        : [...currentGames, gameToSave]
    })
    window.location.hash = '#admin/library'
  }

  const changeGameStatus = (gameId: string, nextStatus: GameStatus) => {
    const currentGame = games.find((item) => item.id === gameId)
    if (
      !currentGame ||
      !getAllowedStatusTransitions(currentGame.status).includes(nextStatus)
    ) {
      return
    }

    const lastUpdated = new Date().toISOString()
    updateGames((currentGames) =>
      currentGames.map((item) =>
        item.id === gameId ? { ...item, status: nextStatus, lastUpdated } : item,
      ),
    )
  }

  const duplicateGame = (gameId: string) => {
    const original = games.find((item) => item.id === gameId)
    if (!original) return

    const now = new Date().toISOString()
    const duplicate: TherapeuticGame = {
      ...original,
      id: `${original.id}-copy-${Date.now().toString(36)}`,
      title: `${original.title} (copy)`,
      modalities: [...original.modalities],
      goals: [...original.goals],
      ageGroups: [...original.ageGroups],
      formats: [...original.formats],
      skills: [...original.skills],
      therapistInstructions: [...original.therapistInstructions],
      status: 'draft',
      createdAt: now,
      lastUpdated: now,
    }
    updateGames((currentGames) => [...currentGames, duplicate])
  }

  let pageContent: ReactNode

  if (route.page === 'admin') {
    const section = route.section
    if (section === 'overview') {
      pageContent = <AdminOverviewPage games={games} />
    } else if (section === 'settings') {
      pageContent = (
        <AdminSettingsPage
          canExportLocalCatalog={canExportLocalCatalog}
          games={games}
        />
      )
    } else if (section === 'create') {
      pageContent = <GameEditorPage onSave={saveGame} />
    } else {
      pageContent = (
        <AdminGameListPage
          games={games}
          onDuplicate={duplicateGame}
          onStatusChange={changeGameStatus}
          view={getListView(section)}
        />
      )
    }
  } else if (route.page === 'adminEditor') {
    pageContent =
      route.gameId && !game ? (
        <AdminNotFoundPage />
      ) : (
        <GameEditorPage existingGame={game} onSave={saveGame} />
      )
  } else if (route.page === 'adminPreview') {
    pageContent = game ? (
      <AdminGamePreviewPage
        game={game}
        onApprove={() => changeGameStatus(game.id, 'approved')}
      />
    ) : (
      <AdminNotFoundPage />
    )
  } else {
    switch (route.page) {
      case 'home':
        pageContent = <HomePage activePage={activePage} />
        break
      case 'library':
        pageContent = <GamesLibraryPage games={games} />
        break
      case 'details':
        pageContent = game ? <GameDetailsPage game={game} /> : <NotFoundPage />
        break
      case 'player': {
        const href = game && launchHref(game)
        pageContent = !href ? (
          <NotFoundPage />
        ) : href.startsWith('#') ? (
          <Suspense fallback={<p className="page-container">Loading the game…</p>}>
            <EmotionExplorerPage />
          </Suspense>
        ) : (
          <OpenInKite href={href} />
        )
        break
      }
      case 'therapistAccess':
        pageContent = (
          <Suspense fallback={<p className="page-container">Loading account setup…</p>}>
            <TherapistAccessPage mode={route.mode} />
          </Suspense>
        )
        break
      case 'therapistPortal':
        pageContent = <TherapistPortalPage games={games} section={route.section} />
        break
      case 'notFound':
        pageContent = <NotFoundPage />
        break
    }
  }

  const protectedRoute = isAdminRoute || route.page === 'therapistPortal'
  if (protectedRoute) {
    if (authLoading) {
      pageContent = (
        <section className="auth-route-state page-container" role="status">
          Checking your account…
        </section>
      )
    } else if (!user) {
      pageContent = (
        <section className="auth-route-state page-container">
          <p className="eyebrow">Sign-in required</p>
          <h1>This workspace requires an account.</h1>
          <p>Sign in or create an account to continue.</p>
          <a
            className="primary-button"
            href={
              isAdminRoute
                ? '#therapist/login?next=admin'
                : '#therapist/login'
            }
          >
            Continue to sign in <span aria-hidden="true">→</span>
          </a>
        </section>
      )
    } else if (profileError || !profile) {
      pageContent = (
        <section className="auth-route-state page-container" role="alert">
          <p className="eyebrow">Account profile unavailable</p>
          <h1>We could not verify your account permissions.</h1>
          <p>
            {profileError ||
              'No profile was returned. Apply the Supabase profile migration and sign in again.'}
          </p>
        </section>
      )
    } else if (isAdminRoute && profile.role !== 'admin') {
      pageContent = (
        <section className="auth-route-state page-container" role="alert">
          <p className="eyebrow">Administrator access only</p>
          <h1>This account cannot manage the game library.</h1>
          <p>
            Administrator access is assigned by the platform owner. Regular
            accounts cannot create, edit, approve, publish, or archive games.
          </p>
          <a className="primary-button" href="#therapist/overview">
            Return to your workspace <span aria-hidden="true">→</span>
          </a>
        </section>
      )
    }
  }

  const adminSection = isAdminRoute ? getAdminSection(route, game) : null
  const canAccessAdmin =
    !authLoading && !profileError && profile?.role === 'admin'

  return (
    <>
      {route.page !== 'home' && (
        <SiteHeader
          activePage={activePage}
          showAdmin={!authLoading && profile?.role === 'admin'}
        />
      )}
      <main>
        {isAdminRoute && adminSection && canAccessAdmin ? (
          <AdminLayout
            activeSection={adminSection}
            storageError={storageError}
          >
            {pageContent}
          </AdminLayout>
        ) : (
          pageContent
        )}
      </main>
      {route.page !== 'home' && route.page !== 'player' && <SiteFooter />}
    </>
  )
}

export default App
