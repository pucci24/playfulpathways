import { useState } from 'react'
import useAuth from '../auth/useAuth'
import {
  createSharedGameSession,
  sharedInvitationUrl,
  storeSharedSessionAccess,
  storeSharedSessionGame,
  storeSharedSessionInvitation,
  type CreatedSharedGameSession,
} from '../collaboration/sharedSessions'
import type { TherapeuticGame } from '../types/game'

export default function ShareGamePage({
  game,
}: {
  game: TherapeuticGame
}) {
  const { profile } = useAuth()
  const canShare = profile?.role === 'therapist' || profile?.role === 'admin'
  const [created, setCreated] = useState<CreatedSharedGameSession>()
  const [invitationUrl, setInvitationUrl] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')

  const createLink = async () => {
    setBusy(true)
    setNotice('')
    try {
      const session = await createSharedGameSession(game.id)
      const url = sharedInvitationUrl(session.invitationToken)
      storeSharedSessionAccess(
        session.session.id,
        session.accessToken,
        session.participantRole,
      )
      storeSharedSessionInvitation(session.session.id, url)
      storeSharedSessionGame(session.session.id, session.game)
      setCreated(session)
      setInvitationUrl(url)
      setNotice('Your private invitation is ready. It expires in one hour.')
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : 'A shared session could not be created.',
      )
    } finally {
      setBusy(false)
    }
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(invitationUrl)
      setNotice('Invitation link copied.')
    } catch (error) {
      setNotice(
        error instanceof Error
          ? `Could not copy the invitation: ${error.message}`
          : 'Could not copy the invitation.',
      )
    }
  }

  const launchSession = () => {
    if (!created) return
    window.location.hash = `#play/${encodeURIComponent(game.id)}?session=${encodeURIComponent(created.session.id)}&role=therapist`
  }

  return (
    <section className="share-page page-container">
      <div className="share-page-hero pp-page-hero">
        <a className="back-link" href={`#game/${game.id}`}>
          ← Back to game details
        </a>
        <div className="share-heading">
          <p className="eyebrow">Therapist workspace</p>
          <h1>Share a game</h1>
          <p className="page-intro">
            Create a private, time-limited invitation for one approved activity.
            Your client can join without creating an account.
          </p>
        </div>
      </div>

      <div className="share-layout">
        <section aria-labelledby="share-setup-title" className="share-panel">
          <div className="share-panel-heading">
            <span className="share-step-number">1</span>
            <div>
              <p className="eyebrow">Selected activity</p>
              <h2 id="share-setup-title">{game.title}</h2>
            </div>
          </div>
          <p className="share-game-description">{game.shortDescription}</p>
          <div className="share-game-meta">
            <span>{game.durationMinutes} minutes</span>
            <span>{game.ageGroups.length} age groups</span>
            <span>{game.formats.join(' / ')}</span>
          </div>

          <div className="share-access-preview">
            <span className="share-step-number">2</span>
            <div>
              <h3>Private access</h3>
              <p>
                The server verifies the approved activity, limits the invitation
                to this session, and expires it after one hour.
              </p>
              <div className="future-setting-list">
                <span>One approved game</span>
                <span>One-hour expiry</span>
                <span>End access at any time</span>
              </div>
            </div>
          </div>

          {created ? (
            <div className="share-created-session">
              <label htmlFor="shared-session-link">Private invitation link</label>
              <input
                id="shared-session-link"
                readOnly
                value={invitationUrl}
                onFocus={(event) => event.currentTarget.select()}
              />
              <div className="share-created-actions">
                <button
                  className="primary-button"
                  onClick={() => void copyLink()}
                  type="button"
                >
                  Copy invitation
                </button>
                <button
                  className="secondary-button"
                  onClick={launchSession}
                  type="button"
                >
                  Launch shared game
                </button>
              </div>
            </div>
          ) : (
            <button
              className="primary-button"
              disabled={!canShare || busy}
              onClick={() => void createLink()}
              type="button"
            >
              {busy ? 'Creating private session…' : 'Create invitation link'}
              {!busy && <span aria-hidden="true"> →</span>}
            </button>
          )}
          {notice && (
            <p aria-live="polite" className="share-session-notice" role="status">
              {notice}
            </p>
          )}
          {!canShare && (
            <p className="disabled-reason">
              Sign in with an account that has therapist or administrator access
              to create a shared session.
            </p>
          )}
        </section>

        <aside className="sharing-safety-card">
          <div className="safety-icon" aria-hidden="true">
            ✦
          </div>
          <p className="eyebrow">Session privacy</p>
          <h2>One session, no client account</h2>
          <p>
            Invitations contain no therapist or client identity. Shared
            activity state is accessible only to participants while the
            private session is active.
          </p>
          <a className="secondary-button" href={`#child-preview/${game.id}`}>
            Preview child experience
          </a>
        </aside>
      </div>
    </section>
  )
}
