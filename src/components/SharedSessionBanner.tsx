import { useState } from 'react'
import {
  clearSharedSessionCredentials,
  endSharedGameSession,
  getSharedSessionInvitation,
} from '../collaboration/sharedSessions'
import type { SharedParticipantRole } from '../collaboration/useSharedGameState'

export default function SharedSessionBanner({
  sessionId,
  role,
  therapistConnected,
  clientConnected,
  sessionClosed,
  connectionError,
}: {
  sessionId: string
  role: SharedParticipantRole
  therapistConnected: boolean
  clientConnected: boolean
  sessionClosed: boolean
  connectionError: string
}) {
  const [notice, setNotice] = useState('')
  const invitationUrl = getSharedSessionInvitation(sessionId)

  const copyInvitation = async () => {
    if (!invitationUrl) {
      setNotice('The invitation link is no longer available in this tab.')
      return
    }
    try {
      await navigator.clipboard.writeText(invitationUrl)
      setNotice('Invitation link copied. It expires after one hour.')
    } catch (error) {
      setNotice(
        error instanceof Error
          ? `Could not copy the invitation: ${error.message}`
          : 'Could not copy the invitation.',
      )
    }
  }

  const endSession = async () => {
    try {
      await endSharedGameSession(sessionId)
      clearSharedSessionCredentials(sessionId)
      window.location.hash = '#therapist/sessions'
    } catch (error) {
      setNotice(
        error instanceof Error
          ? `Could not end the session: ${error.message}`
          : 'Could not end the session.',
      )
    }
  }

  return (
    <aside aria-label="Shared-session status" className="shared-session-banner">
      <div>
        <p className="shared-session-label">Private shared session</p>
        {(connectionError || notice) && (
          <p
            aria-live="polite"
            className={connectionError ? 'shared-session-error' : 'shared-session-note'}
            role={connectionError ? 'alert' : 'status'}
          >
            {connectionError || notice}
          </p>
        )}
      </div>
      <div className="shared-session-controls">
        <span className={`connection-pill${therapistConnected ? ' is-connected' : ''}`}>
          Therapist {therapistConnected ? 'connected' : 'disconnected'}
        </span>
        <span className={`connection-pill${clientConnected ? ' is-connected' : ''}`}>
          Client {clientConnected ? 'connected' : 'disconnected'}
        </span>
        {sessionClosed ? (
          <strong className="session-closed-label">Session ended or unavailable</strong>
        ) : role === 'therapist' ? (
          <>
            {invitationUrl && (
              <button
                className="session-small-button"
                onClick={() => void copyInvitation()}
                type="button"
              >
                Copy invitation
              </button>
            )}
            <button
              className="session-end-button"
              onClick={() => void endSession()}
              type="button"
            >
              End session
            </button>
          </>
        ) : (
          <button
            className="session-small-button"
            onClick={() => {
              clearSharedSessionCredentials(sessionId)
              window.location.hash = '#home'
            }}
            type="button"
          >
            Leave session
          </button>
        )}
      </div>
    </aside>
  )
}
