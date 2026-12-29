import { useState } from 'react'
import GamePreview from '../../components/GamePreview'
import { GAME_STATUS_LABELS, type TherapeuticGame } from '../../types/game'

type PreviewMode = 'therapist' | 'child'

export default function AdminGamePreviewPage({
  game,
  onApprove,
}: {
  game: TherapeuticGame
  onApprove: () => void
}) {
  const [mode, setMode] = useState<PreviewMode>('therapist')

  return (
    <div className="admin-page">
      <a className="admin-back-link" href="#admin/library">
        ← Back to game library
      </a>
      <div className="admin-page-heading preview-page-heading pp-page-hero">
        <div>
          <p className="admin-eyebrow">Game preview · {GAME_STATUS_LABELS[game.status]}</p>
          <h1>{game.title}</h1>
          <p>{game.shortDescription}</p>
        </div>
        <a className="admin-secondary-button" href={`#admin/edit/${game.id}`}>
          Edit game
        </a>
      </div>

      <div className="admin-editor-notice" role="note">
        Preview only. Status labels and fictional sample content do not
        represent clinical review or approval for real client use.
      </div>

      <div aria-label="Choose preview audience" className="admin-preview-tabs">
        <button
          aria-pressed={mode === 'therapist'}
          className={mode === 'therapist' ? 'admin-preview-tab-active' : ''}
          onClick={() => setMode('therapist')}
          type="button"
        >
          Therapist view
        </button>
        <button
          aria-pressed={mode === 'child'}
          className={mode === 'child' ? 'admin-preview-tab-active' : ''}
          onClick={() => setMode('child')}
          type="button"
        >
          Child view
        </button>
      </div>

      {mode === 'therapist' ? (
        <div className="admin-preview-layout">
          <section className="admin-panel admin-preview-main">
            <p className="admin-eyebrow">For the therapist</p>
            <h2>{game.title}</h2>
            <p className="admin-preview-description">{game.description}</p>
            <h3>Therapist instructions</h3>
            <ol className="admin-preview-instructions">
              {game.therapistInstructions.map((instruction) => (
                <li key={instruction}>{instruction}</li>
              ))}
            </ol>
            <div className="admin-preview-content">
              <span>Activity content</span>
              <p>{game.activityContent}</p>
            </div>
          </section>
          <aside className="admin-panel admin-preview-side">
            <GamePreview game={game} />
            <h3>Activity at a glance</h3>
            <dl className="admin-preview-facts">
              <div>
                <dt>Duration</dt>
                <dd>{game.durationMinutes} minutes</dd>
              </div>
              <div>
                <dt>Format</dt>
                <dd>{game.formats.join(' / ')}</dd>
              </div>
              <div>
                <dt>Play style</dt>
                <dd>{game.playMode}</dd>
              </div>
            </dl>
          </aside>
        </div>
      ) : (
        <section className="admin-child-preview">
          <div className="admin-child-preview-card">
            <div className="child-welcome-art" aria-hidden="true">
              ✿
            </div>
            <p className="admin-eyebrow">Child-facing preview</p>
            <h2>{game.title}</h2>
            <p className="admin-client-instructions">
              {game.clientInstructions}
            </p>
            <GamePreview game={game} />
            <p className="admin-preview-content">
              <span>Activity</span>
              {game.activityContent}
            </p>
            <p className="admin-preview-disclaimer">
              This is a local preview. It does not create a child account,
              secure link, or saved activity.
            </p>
          </div>
        </section>
      )}

      {game.status === 'pending-review' && (
        <div className="admin-approval-footer">
          <p>Have you finished reviewing this game?</p>
          <button className="admin-primary-button" onClick={onApprove} type="button">
            Approve game
          </button>
        </div>
      )}
    </div>
  )
}
