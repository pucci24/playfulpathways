import GamePreview from '../components/GamePreview'
import { GAME_STATUS_LABELS, type TherapeuticGame } from '../types/game'

function DetailTagList({ values }: { values: string[] }) {
  return (
    <div className="game-tag-list detail-tag-list">
      {values.map((value) => (
        <span className="game-tag" key={value}>
          {value}
        </span>
      ))}
    </div>
  )
}

export default function GameDetailsPage({
  game,
}: {
  game: TherapeuticGame
}) {
  return (
    <section className="details-page page-container">
      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <a href="#home">Home</a>
        <span aria-hidden="true">/</span>
        <a href="#library">Games Library</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{game.title}</span>
      </nav>

      <div className="details-intro pp-page-hero">
        <div>
          <span className={`sample-status status-${game.status}`}>
            {game.status === 'approved'
              ? 'Approved status · fictional demo'
              : `${GAME_STATUS_LABELS[game.status]} · prototype record`}
          </span>
          <h1>{game.title}</h1>
          <p className="details-description">{game.description}</p>
        </div>
        <div className="details-actions">
          <a className="primary-button" href={`#play/${game.id}`}>
            Launch game preview <span aria-hidden="true">→</span>
          </a>
          <a className="secondary-button" href={`#share/${game.id}`}>
            Sharing prototype
          </a>
        </div>
      </div>

      <div className="details-grid">
        <div className="details-main-column">
          <section aria-labelledby="preview-title" className="details-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Take a look inside</p>
                <h2 id="preview-title">Game preview</h2>
              </div>
              <span className="preview-chip">Preview only</span>
            </div>
            <GamePreview game={game} />
          </section>

          <section
            aria-labelledby="therapist-instructions-title"
            className="details-panel therapist-instructions"
          >
            <p className="eyebrow">Facilitator notes</p>
            <h2 id="therapist-instructions-title">Instructions for therapists</h2>
            <ol>
              {game.therapistInstructions.map((instruction) => (
                <li key={instruction}>{instruction}</li>
              ))}
            </ol>
            <p className="clinical-note">
              These fictional instructions are examples for the prototype.
              Review and adapt any activity before clinical use.
            </p>
          </section>
        </div>

        <aside aria-label="Game information" className="details-sidebar">
          <section className="details-panel">
            <h2>At a glance</h2>
            <dl className="game-facts">
              <div>
                <dt>Category</dt>
                <dd>{game.category ?? 'Therapeutic Activities'}</dd>
              </div>
              <div>
                <dt>Estimated duration</dt>
                <dd>{game.durationMinutes} minutes</dd>
              </div>
              <div>
                <dt>Difficulty</dt>
                <dd>{game.difficulty}</dd>
              </div>
              <div>
                <dt>Play style</dt>
                <dd>{game.playMode}</dd>
              </div>
              <div>
                <dt>Format</dt>
                <dd>{game.formats.join(' or ')}</dd>
              </div>
            </dl>
          </section>

          <section className="details-panel">
            <h2>Target age groups</h2>
            <DetailTagList values={game.ageGroups} />
          </section>

          <section className="details-panel">
            <h2>Therapeutic modalities</h2>
            <DetailTagList values={game.modalities} />
          </section>

          <section className="details-panel">
            <h2>Therapeutic goals</h2>
            <DetailTagList values={game.goals} />
          </section>

          <section className="details-panel">
            <h2>Skills explored</h2>
            <DetailTagList values={game.skills} />
          </section>
        </aside>
      </div>
    </section>
  )
}
