import { GameArt } from '../components/GameCard'
import { REVIEW_NOTICE } from '../data/games'
import { ageLabel, launchHref, tryHref } from '../lib/launch'
import type { TherapeuticGame } from '../types/game'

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

export default function GameDetailsPage({ game }: { game: TherapeuticGame }) {
  const launch = launchHref(game)
  const look = tryHref(game)
  const solo = game.experience === 'emotion-explorer'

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
          <div className="details-title-row">
            <GameArt game={game} />
            <h1>{game.title}</h1>
          </div>
          <p className="details-description">{game.shortDescription}</p>
          {game.otherTitles && game.otherTitles.length > 0 && (
            <p className="details-other-titles">
              Called {game.otherTitles.map((title) => `“${title}”`).join(' or ')} for other ages.
            </p>
          )}
        </div>
        <div className="details-actions">
          {launch ? (
            <a className="primary-button" href={launch}>
              {solo ? 'Play' : 'Use this activity'}
            </a>
          ) : (
            <p className="details-no-launch">This one doesn’t have an activity to open yet.</p>
          )}
          {look && (
            <a className="secondary-button" href={look}>
              Look around first
            </a>
          )}
        </div>
      </div>

      <div className="details-grid">
        <div className="details-main-column">
          {game.contents && game.contents.length > 0 && (
            <section aria-labelledby="contents-title" className="details-panel">
              <h2 id="contents-title">What’s inside</h2>
              <ul className="details-contents">
                {game.contents.map((item) => <li key={item}>{item}</li>)}
              </ul>
              <p className="clinical-note">
                {solo
                  ? 'Played on one device. Progress is saved in that browser.'
                  : 'Fill it in side by side on one screen, or start a live session and work on two. The wording changes to fit the child’s age group.'}
              </p>
            </section>
          )}

          <section aria-labelledby="therapist-instructions-title" className="details-panel therapist-instructions">
            <h2 id="therapist-instructions-title">For the therapist</h2>
            {game.description !== game.shortDescription && <p className="details-why">{game.description}</p>}
            <ul>
              {game.therapistInstructions.map((instruction) => (
                <li key={instruction}>{instruction}</li>
              ))}
            </ul>
            <p className="clinical-note">{REVIEW_NOTICE}</p>
          </section>
        </div>

        <aside aria-label="Activity information" className="details-sidebar">
          <section className="details-panel">
            <h2>At a glance</h2>
            <dl className="game-facts">
              <div><dt>Topic</dt><dd>{game.category ?? 'Therapeutic Activities'}</dd></div>
              <div><dt>Ages</dt><dd>{ageLabel(game).replace('Ages ', '')}</dd></div>
              <div><dt>Time</dt><dd>About {game.durationMinutes} minutes</dd></div>
              <div><dt>Format</dt><dd>{game.formats.join(' or ')}</dd></div>
              {game.approach && <div><dt>Approach</dt><dd>{game.approach}</dd></div>}
            </dl>
          </section>
          <section className="details-panel">
            <h2>Therapeutic goals</h2>
            <DetailTagList values={game.goals} />
          </section>
          <section className="details-panel">
            <h2>Therapeutic modalities</h2>
            <DetailTagList values={game.modalities} />
          </section>
        </aside>
      </div>
    </section>
  )
}
