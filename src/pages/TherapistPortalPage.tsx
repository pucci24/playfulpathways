import { useCallback, useEffect, useState } from 'react'
import useAuth from '../auth/useAuth'
import {
  createSharedGameSession,
  endSharedGameSession,
  getSharedGameSessionStatus,
  getSharedSessionInvitation,
  listSharedGameSessions,
  sharedInvitationUrl,
  storeSharedSessionAccess,
  storeSharedSessionGame,
  storeSharedSessionInvitation,
  type SharedGameSession,
} from '../collaboration/sharedSessions'
import type { TherapeuticGame } from '../types/game'
import { getApprovedGames } from '../types/game'

export type TherapistPortalSection =
  | 'overview'
  | 'games'
  | 'favorites'
  | 'start'
  | 'sessions'
  | 'settings'

const PORTAL_NAV: { id: TherapistPortalSection; label: string; icon: string }[] = [
  { id: 'overview', label: 'Overview', icon: '⌂' },
  { id: 'games', label: 'Browse Games', icon: '▦' },
  { id: 'favorites', label: 'Favorites', icon: '♡' },
  { id: 'start', label: 'Start a Shared Session', icon: '↗' },
  { id: 'sessions', label: 'Active Sessions', icon: '◷' },
  { id: 'settings', label: 'Account Settings', icon: '⚙' },
]

const FAVORITES_KEY = 'playful-pathways.demo-favorites.v1'
const RECENT_KEY = 'playful-pathways.demo-recent.v1'

function readIdList(key: string) {
  const saved = window.localStorage.getItem(key)
  if (saved === null) return []
  const parsed: unknown = JSON.parse(saved)
  if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === 'string')) {
    throw new Error('Saved demo therapist preferences are not in the expected format.')
  }
  return parsed
}

function loadPortalPreferences() {
  try {
    return {
      favorites: readIdList(FAVORITES_KEY),
      recent: readIdList(RECENT_KEY),
      error: '',
    }
  } catch (error) {
    return {
      favorites: [],
      recent: [],
      error:
        error instanceof Error
          ? error.message
          : 'Could not load local demo preferences.',
    }
  }
}

function writeIdList(key: string, values: string[]) {
  window.localStorage.setItem(key, JSON.stringify(values))
}

function GameTile({
  game,
  favorite,
  canStart,
  onFavorite,
  onStartLocal,
  onStartRemote,
}: {
  game: TherapeuticGame
  favorite: boolean
  canStart: boolean
  onFavorite: () => void
  onStartLocal: () => void
  onStartRemote: () => void
}) {
  return (
    <article className="portal-game-card">
      <div className="portal-game-art" aria-hidden="true">
        <span>{game.experience === 'drawing-studio' ? '✿' : game.experience === 'feelings-monster' ? '◉' : '✦'}</span>
      </div>
      <div className="portal-game-content">
        <div className="portal-game-title-row">
          <div>
            <p className="portal-game-kicker">{game.category || 'Therapeutic Activity'}</p>
            <h3>{game.title}</h3>
          </div>
          <button
            aria-label={favorite ? `Remove ${game.title} from favorites` : `Add ${game.title} to favorites`}
            aria-pressed={favorite}
            className={`favorite-toggle${favorite ? ' favorite-active' : ''}`}
            onClick={onFavorite}
            type="button"
          >
            {favorite ? '♥' : '♡'}
          </button>
        </div>
        <p>{game.shortDescription}</p>
        <div className="portal-game-tags">
          <span>{game.durationMinutes} min</span>
          <span>{game.ageGroups.length} age groups</span>
          <span>{game.formats.join(' / ')}</span>
        </div>
        <div className="portal-game-actions">
          <a className="portal-secondary-button" href={`#game/${game.id}`}>View details</a>
          <a className="portal-secondary-button" href={`#play/${game.id}`} onClick={onStartLocal}>Start Local Session</a>
          <button
            className="portal-primary-button"
            disabled={!canStart}
            onClick={() => void onStartRemote()}
            title={!canStart ? 'A therapist account is required to start a remote session.' : undefined}
            type="button"
          >
            Start Remote Session
          </button>
        </div>
        {!canStart && <p className="portal-disabled-note">A therapist account is required to start a remote session.</p>}
      </div>
    </article>
  )
}

function SessionRow({
  session,
  onCopy,
  onEnd,
}: {
  session: SharedGameSession
  onCopy: () => void
  onEnd: () => void
}) {
  const status = getSharedGameSessionStatus(session)
  return (
    <article className="portal-session-row">
      <div>
        <h3>{session.gameTitle}</h3>
        <p>
          Created {new Date(session.createdAt).toLocaleString()} · expires{' '}
          {new Date(session.expiresAt).toLocaleTimeString()}
        </p>
      </div>
      <span className={`portal-session-status status-${status}`}>{status}</span>
      <div className="portal-session-actions">
        {status === 'active' && (
          <>
            <button className="portal-secondary-button" onClick={onCopy} type="button">
              Copy invitation
            </button>
            <button className="portal-danger-button" onClick={onEnd} type="button">
              End session
            </button>
          </>
        )}
      </div>
    </article>
  )
}

export default function TherapistPortalPage({
  games,
  section,
}: {
  games: TherapeuticGame[]
  section: TherapistPortalSection
}) {
  const { profile, user, signOut } = useAuth()
  const approvedGames = getApprovedGames(games)
  const [preferences, setPreferences] = useState(loadPortalPreferences)
  const [sessions, setSessions] = useState<SharedGameSession[]>([])
  const [sessionError, setSessionError] = useState('')
  const [notice, setNotice] = useState('')
  const [authError, setAuthError] = useState('')
  const canManageSessions = profile?.role === 'therapist' || profile?.role === 'admin'

  const handleSignOut = async () => {
    try {
      await signOut()
      window.location.hash = '#therapist/login'
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : 'Could not sign out.',
      )
    }
  }

  const refreshSessions = useCallback(async () => {
    try {
      setSessions(await listSharedGameSessions())
      setSessionError('')
    } catch (error) {
      setSessionError(
        error instanceof Error ? error.message : 'Could not load shared sessions.',
      )
    }
  }, [])

  useEffect(() => {
    if (canManageSessions && (section === 'overview' || section === 'sessions')) {
      void refreshSessions()
    }
  }, [canManageSessions, refreshSessions, section])

  const toggleFavorite = (gameId: string) => {
    const favorites = preferences.favorites.includes(gameId)
      ? preferences.favorites.filter((id) => id !== gameId)
      : [...preferences.favorites, gameId]
    try {
      writeIdList(FAVORITES_KEY, favorites)
      setPreferences((current) => ({ ...current, favorites, error: '' }))
    } catch (error) {
      setPreferences((current) => ({
        ...current,
        error:
          error instanceof Error
            ? `Could not save demo favorites: ${error.message}`
            : 'Could not save demo favorites.',
      }))
    }
  }

  const recordRecentGame = (gameId: string) => {
    const recent = [gameId, ...preferences.recent.filter((id) => id !== gameId)].slice(0, 5)
    try {
      writeIdList(RECENT_KEY, recent)
      setPreferences((current) => ({ ...current, recent, error: '' }))
    } catch (error) {
      setPreferences((current) => ({
        ...current,
        error:
          error instanceof Error
            ? `Could not save recent demo games: ${error.message}`
            : 'Could not save recent demo games.',
      }))
    }
  }

  const startRemoteSession = async (game: TherapeuticGame) => {
    try {
      const created = await createSharedGameSession(game.id)
      const invitationUrl = sharedInvitationUrl(created.invitationToken)
      storeSharedSessionAccess(
        created.session.id,
        created.accessToken,
        created.participantRole,
      )
      storeSharedSessionInvitation(created.session.id, invitationUrl)
      storeSharedSessionGame(created.session.id, created.game)
      recordRecentGame(game.id)
      setSessions((current) => [created.session, ...current])
      window.location.hash = `#play/${game.id}?session=${encodeURIComponent(created.session.id)}&role=therapist`
    } catch (error) {
      setSessionError(
        error instanceof Error
          ? error.message
          : 'Could not start a shared session.',
      )
    }
  }

  const endSession = async (session: SharedGameSession) => {
    try {
      await endSharedGameSession(session.id)
      await refreshSessions()
      setNotice('The shared session has ended.')
    } catch (error) {
      setSessionError(
        error instanceof Error
          ? `Could not end the session: ${error.message}`
          : 'Could not end the session.',
      )
    }
  }

  const copyInvitation = async (session: SharedGameSession) => {
    const url = getSharedSessionInvitation(session.id)
    if (!url) {
      setNotice('The original invitation link is no longer available in this tab.')
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setNotice('Invitation link copied.')
    } catch (error) {
      setNotice(
        error instanceof Error
          ? `Could not copy the invitation: ${error.message}`
          : 'Could not copy the invitation.',
      )
    }
  }

  const visibleGames =
    section === 'favorites'
      ? approvedGames.filter((game) => preferences.favorites.includes(game.id))
      : approvedGames
  const recentGames = preferences.recent
    .map((id) => approvedGames.find((game) => game.id === id))
    .filter((game): game is TherapeuticGame => Boolean(game))
  const activeSessions = sessions.filter(
    (session) => getSharedGameSessionStatus(session) === 'active',
  )

  return (
    <>
      <section className="page-container activity-library-page portal-hero-container">
        <div className="page-heading library-page-heading activity-library-heading pp-page-hero portal-page-heading">
          <div>
            <a className="back-link" href="#home">
              ← Home
            </a>
            <p className="eyebrow">Authenticated account workspace</p>
            <h1>{PORTAL_NAV.find((item) => item.id === section)?.label}</h1>
          </div>
          <button
            className="portal-secondary-button"
            onClick={() => void handleSignOut()}
            type="button"
          >
            Sign out
          </button>
        </div>
      </section>

      <div className="therapist-portal">
        <aside className="portal-sidebar">
          <div className="portal-user-card">
            <span className="portal-avatar" aria-hidden="true">
              {(profile?.displayName || user?.email || 'U').slice(0, 1).toUpperCase()}
            </span>
            <div>
              <strong>{profile?.displayName || user?.email || 'Account'}</strong>
              <span>{profile?.role || 'Authenticated account'}</span>
            </div>
          </div>
          <nav aria-label="Account workspace navigation" className="portal-nav">
            {PORTAL_NAV.map((item) => (
              <a
                aria-current={section === item.id ? 'page' : undefined}
                className={`portal-nav-link${section === item.id ? ' portal-nav-active' : ''}`}
                href={`#therapist/${item.id}`}
                key={item.id}
              >
                <span aria-hidden="true">{item.icon}</span>{item.label}
              </a>
            ))}
          </nav>
          <div className="portal-sidebar-note">
            <strong>Workspace note</strong>
            <p>
              Favorites and recent games are stored in this browser. Shared
              sessions are server-managed and clients do not need an account.
            </p>
          </div>
        </aside>

        <section className="portal-main">
          <div className="portal-demo-warning" role="note">
            Game catalog and therapist preferences are prototype data. Shared
            sessions are server-validated, time-limited, and do not store client
            identity or clinical notes.
          </div>
          {(authError || preferences.error || sessionError || notice) && (
            <p
              aria-live="polite"
              className={authError || sessionError ? 'portal-error' : 'portal-notice'}
              role={authError ? 'alert' : 'status'}
            >
              {authError || sessionError || preferences.error || notice}
            </p>
          )}

          {section === 'overview' && (
            <div className="portal-section-content">
              <div className="portal-stat-grid">
                <article><span>Approved games</span><strong>{approvedGames.length}</strong><small>Available in this sample library</small></article>
                <article><span>Favorite games</span><strong>{preferences.favorites.length}</strong><small>Saved in this browser only</small></article>
                <article><span>Active shared sessions</span><strong>{activeSessions.length}</strong><small>Private and time-limited</small></article>
              </div>
              <div className="portal-subsection-heading"><h2>Recently played</h2><a href="#therapist/games">Browse all</a></div>
              {recentGames.length ? (
                <div className="portal-game-grid">
                  {recentGames.map((game) => (
                    <GameTile
                      canStart={canManageSessions}
                      favorite={preferences.favorites.includes(game.id)}
                      game={game}
                      key={game.id}
                      onFavorite={() => toggleFavorite(game.id)}
                      onStartLocal={() => recordRecentGame(game.id)}
                      onStartRemote={() => startRemoteSession(game)}
                    />
                  ))}
                </div>
              ) : <p className="portal-empty-state">Your recent games will appear here after you start a shared session.</p>}
            </div>
          )}

          {(section === 'games' || section === 'favorites' || section === 'start') && (
            <div className="portal-section-content">
              {section === 'start' && (
                <div className="portal-info-panel">
                  <h2>Start a session</h2>
                  <p>
                    Start a local session to play together on this computer, or
                    start a remote session to create a private therapist-client
                    invitation. Remote invitations expire after one hour, and
                    clients can join without creating an account.
                  </p>
                </div>
              )}
              {visibleGames.length ? (
                <div className="portal-game-grid">
                  {visibleGames.map((game) => (
                    <GameTile
                      canStart={canManageSessions}
                      favorite={preferences.favorites.includes(game.id)}
                      game={game}
                      key={game.id}
                      onFavorite={() => toggleFavorite(game.id)}
                      onStartLocal={() => recordRecentGame(game.id)}
                      onStartRemote={() => startRemoteSession(game)}
                    />
                  ))}
                </div>
              ) : (
                <p className="portal-empty-state">
                  {section === 'favorites'
                    ? 'No favorites yet. Add a game with the heart button in Browse Games.'
                    : 'There are no approved games to display.'}
                </p>
              )}
            </div>
          )}

          {section === 'sessions' && (
            <div className="portal-section-content">
              <div className="portal-info-panel">
                <h2>Shared sessions</h2>
                <p>Sessions expire after one hour. Ending a session immediately revokes further access for both participants.</p>
              </div>
              {sessions.length ? (
                <div className="portal-session-list">
                  {sessions.map((session) => (
                    <SessionRow
                      key={session.id}
                      onCopy={() => void copyInvitation(session)}
                      onEnd={() => void endSession(session)}
                      session={session}
                    />
                  ))}
                </div>
              ) : <p className="portal-empty-state">No shared sessions have been created.</p>}
            </div>
          )}

          {section === 'settings' && (
            <div className="portal-section-content">
              <div className="portal-info-panel settings-prototype-panel">
                <h2>Account</h2>
                <p>
                  Your account identity and standard user role are managed by
                  Supabase. Therapist-specific tools and per-account game history are
                  not connected yet.
                </p>
                <p>
                  <strong>Email:</strong> {user?.email || 'Unavailable'}
                  <br />
                  <strong>Role:</strong> {profile?.role || 'Unavailable'}
                </p>
                <a className="portal-secondary-button" href="#therapist/recover">
                  Reset password
                </a>
              </div>
            </div>
          )}
        </section>
      </div>
    </>
  )
}
