import type { CSSProperties } from 'react'
import { ageLabel } from '../lib/launch'
import type { TherapeuticGame } from '../types/game'

/** The picture for an activity: its emoji on a wash of its topic's color. */
export function GameArt({ game }: { game: TherapeuticGame }) {
  return (
    <span aria-hidden="true" className="game-emoji" style={{ '--accent': game.accent ?? '#718E78' } as CSSProperties}>
      {game.emoji ?? '✦'}
    </span>
  )
}

export default function GameCard({ game }: { game: TherapeuticGame }) {
  return (
    <article className="game-card activity-game-card">
      <div className="game-artwork">
        <GameArt game={game} />
        <span className="activity-format-pill">{game.kind ?? 'Activity'}</span>
        <span className="game-duration">{game.durationMinutes} min</span>
      </div>
      <div className="game-card-content activity-game-card-content">
        <span className="game-category">{game.category ?? 'Therapeutic Activities'}</span>
        <h3>{game.title}</h3>
        <p className="game-card-description">{game.shortDescription}</p>
        <div className="activity-game-card-footer">
          <span className="activity-game-card-meta">{ageLabel(game)}</span>
          <a
            aria-label={`View details for ${game.title}`}
            className="game-detail-link activity-explore-link"
            href={`#game/${game.id}`}
          >
            View activity <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </article>
  )
}
