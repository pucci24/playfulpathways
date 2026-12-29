import { useEffect, useRef, useState } from 'react'
import {
  redeemSharedGameInvitation,
  storeSharedSessionAccess,
  storeSharedSessionGame,
} from '../collaboration/sharedSessions'
import { BrandMark } from '../components/SiteHeader'

export default function ClientJoinPage({
  invitationToken,
}: {
  invitationToken: string
}) {
  const [error, setError] = useState('')
  const requestedToken = useRef<string | null>(null)

  useEffect(() => {
    if (requestedToken.current === invitationToken) return
    requestedToken.current = invitationToken

    void redeemSharedGameInvitation(invitationToken)
      .then((session) => {
        storeSharedSessionAccess(
          session.sessionId,
          session.accessToken,
          session.participantRole,
        )
        storeSharedSessionGame(session.sessionId, session.game)
        const nextUrl = new URL(window.location.href)
        nextUrl.hash = `play/${encodeURIComponent(session.game.id)}?session=${encodeURIComponent(session.sessionId)}&role=client`
        window.location.replace(nextUrl.toString())
      })
      .catch((cause: unknown) => {
        setError(
          cause instanceof Error
            ? cause.message
            : 'This invitation is unavailable. Ask your therapist for a new link.',
        )
      })

  }, [invitationToken])

  return (
    <section className="client-join-page">
      <a className="brand client-join-brand" href="#home">
        <BrandMark />
        <span>Playful Pathways</span>
      </a>
      <div className="client-join-card">
        <div className="client-join-illustration" aria-hidden="true">✦</div>
        <p className="eyebrow">A private game invitation</p>
        <h1>{error ? 'This invitation is unavailable' : 'Preparing your game'}</h1>
        <p className="client-join-intro" role={error ? 'alert' : 'status'}>
          {error ||
            'Checking the invitation securely. You do not need to create an account.'}
        </p>
        {error && (
          <a className="secondary-button" href="#home">
            Return to the homepage
          </a>
        )}
      </div>
    </section>
  )
}
