import { useState } from 'react'
import useAuth from '../auth/useAuth'
import { GameArt } from '../components/GameCard'
import { currentGameId } from '../data/games'
import { ageLabel, KITE_JOIN_URL, KITE_URL, launchHref } from '../lib/launch'
import type { TherapeuticGame } from '../types/game'
import { getApprovedGames } from '../types/game'

export type TherapistPortalSection =
  | 'overview'
  | 'games'
  | 'favorites'
  | 'sessions'
  | 'settings'

const PORTAL_NAV: { id: TherapistPortalSection; label: string; icon: string }[] = [
  { id: 'overview', label: 'Overview', icon: '⌂' },
  { id: 'games', label: 'Browse Activities', icon: '▦' },
  { id: 'favorites', label: 'Favorites', icon: '♡' },
  { id: 'sessions', label: 'Session Room', icon: '↗' },
  { id: 'settings', label: 'Account Settings', icon: '⚙' },
]

const FAVORITES_KEY = 'playful-pathways.demo-favorites.v1'
const RECENT_KEY = 'playful-pathways.demo-recent.v1'

function readIdList(key: string) {
  const saved = window.localStorage.getItem(key)
  if (saved === null) return []
  const parsed: unknown = JSON.parse(saved)
  if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === 'string')) {
    throw new Error('Saved therapist preferences are not in the expected format.')
  }
  return [...new Set(parsed.map(currentGameId))]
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
          : 'Could not load local preferences.',
    }
  }
}

function writeIdList(key: string, values: string[]) {
  window.localStorage.setItem(key, JSON.stringify(values))
}

function GameTile({
  game,
  favorite,
  onFavorite,
  onOpen,
}: {
  game: TherapeuticGame
  favorite: boolean
  onFavorite: () => void
  onOpen: () => void
}) {
  return (
    <article className="portal-game-card">
      <div className="portal-game-art" aria-hidden="true">
        <GameArt game={game} />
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
          <span>{ageLabel(game)}</span>
          <span>{game.formats.join(' / ')}</span>
        </div>
        <div className="portal-game-actions">
          <a className="portal-secondary-button" href={`#game/${game.id}`}>View details</a>
          {launchHref(game) && (
            <a className="portal-primary-button" href={launchHref(game)} onClick={onOpen}>Use activity</a>
          )}
        </div>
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
  const [authError, setAuthError] = useState('')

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
            ? `Could not save favorites: ${error.message}`
            : 'Could not save favorites.',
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
            ? `Could not save recent games: ${error.message}`
            : 'Could not save recent games.',
      }))
    }
  }

  const visibleGames =
    section === 'favorites'
      ? approvedGames.filter((game) => preferences.favorites.includes(game.id))
      : approvedGames
  const recentGames = preferences.recent
    .map((id) => approvedGames.find((game) => game.id === id))
    .filter((game): game is TherapeuticGame => Boolean(game))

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
              Favorites and recent games are kept in this browser. Children’s
              work is kept by the session room, also only in this browser.
            </p>
          </div>
        </aside>

        <section className="portal-main">
          {(authError || preferences.error) && (
            <p className="portal-error" role="alert">{authError || preferences.error}</p>
          )}

          {section === 'overview' && (
            <div className="portal-section-content">
              <div className="portal-stat-grid">
                <article><span>Activities</span><strong>{approvedGames.length}</strong><small>In the library</small></article>
                <article><span>Favorites</span><strong>{preferences.favorites.length}</strong><small>Saved in this browser only</small></article>
                <article><span>Session room</span><a className="portal-primary-button" href={KITE_URL}>Open</a><small>Children, worksheets and live sessions</small></article>
              </div>
              <div className="portal-subsection-heading"><h2>Recently used</h2><a href="#therapist/games">Browse all</a></div>
              {recentGames.length ? (
                <div className="portal-game-grid">
                  {recentGames.map((game) => (
                    <GameTile
                      favorite={preferences.favorites.includes(game.id)}
                      game={game}
                      key={game.id}
                      onFavorite={() => toggleFavorite(game.id)}
                      onOpen={() => recordRecentGame(game.id)}
                    />
                  ))}
                </div>
              ) : <p className="portal-empty-state">Activities you open from here will show up in this list.</p>}
            </div>
          )}

          {(section === 'games' || section === 'favorites') && (
            <div className="portal-section-content">
              {visibleGames.length ? (
                <div className="portal-game-grid">
                  {visibleGames.map((game) => (
                    <GameTile
                      favorite={preferences.favorites.includes(game.id)}
                      game={game}
                      key={game.id}
                      onFavorite={() => toggleFavorite(game.id)}
                      onOpen={() => recordRecentGame(game.id)}
                    />
                  ))}
                </div>
              ) : (
                <p className="portal-empty-state">
                  {section === 'favorites'
                    ? 'No favorites yet. Add a game with the heart button in Browse Activities.'
                    : 'There are no approved games to display.'}
                </p>
              )}
            </div>
          )}

          {section === 'sessions' && (
            <div className="portal-section-content">
              <div className="portal-info-panel">
                <h2>Run a session</h2>
                <p>
                  The session room keeps each child’s worksheets and lets you
                  work together on two devices. Pick a child, choose an activity
                  and select Start live session. The child joins with a room code or a link,
                  and you let them in. They don’t need an account.
                </p>
                <div className="portal-game-actions">
                  <a className="portal-primary-button" href={`${KITE_URL}#/kids`}>Open the session room</a>
                  <a className="portal-secondary-button" href={KITE_JOIN_URL}>Join with a code</a>
                </div>
              </div>
            </div>
          )}

          {section === 'settings' && (
            <div className="portal-section-content">
              <div className="portal-info-panel settings-prototype-panel">
                <h2>Account</h2>
                <p>
                  Your account identity and standard user role are managed by
                  Supabase. Favorites and children’s work aren’t tied to your account yet.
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
