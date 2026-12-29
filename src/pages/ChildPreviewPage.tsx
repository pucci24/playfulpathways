import type { TherapeuticGame } from '../types/game'

export default function ChildPreviewPage({
  game,
}: {
  game: TherapeuticGame
}) {
  return (
    <section className="child-page page-container">
      <div className="child-preview-banner">
        Preview only · This activity has not been shared by a therapist
      </div>
      <div className="child-welcome-card">
        <div className="child-welcome-art" aria-hidden="true">
          ✿
        </div>
        <p className="eyebrow">A little space to explore</p>
        <h1>Hi there.</h1>
        <p className="child-welcome-copy">
          Here&apos;s a preview of <strong>{game.title}</strong>. You can take
          your time, skip anything, or stop whenever you like.
        </p>
        <a className="primary-button" href={`#play/${game.id}`}>
          Try a short preview <span aria-hidden="true">→</span>
        </a>
        <p className="child-privacy-note">
          This is a sample screen, not a private or secure shared session.
          Nothing you choose is saved.
        </p>
        <a className="child-back-link" href={`#game/${game.id}`}>
          Return to therapist preview
        </a>
      </div>
    </section>
  )
}
