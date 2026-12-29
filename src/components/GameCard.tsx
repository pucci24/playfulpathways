import type { TherapeuticGame } from '../types/game'

function GameCover({ game }: { game: TherapeuticGame }) {
  if (game.experience === 'drawing-studio') {
    return (
      <svg viewBox="0 0 160 110" fill="none" aria-hidden="true">
        <rect x="31" y="17" width="91" height="70" rx="8" fill="#FFFDF8" />
        <path
          d="M47 66c14-25 23 14 37-7 9-14 16-18 25-2"
          stroke="#D98569"
          strokeLinecap="round"
          strokeWidth="5"
        />
        <circle cx="50" cy="36" r="6" fill="#718E78" />
        <path d="m108 79 25-35 8 6-25 35-10 4 2-10Z" fill="#D6A75F" />
        <path d="m132 44 4-6 8 6-4 6" fill="#587A69" />
      </svg>
    )
  }

  if (game.experience === 'feelings-monster') {
    return (
      <svg viewBox="0 0 160 110" fill="none" aria-hidden="true">
        <path
          d="m51 37 2-17 17 11c7-3 15-3 22 0l17-11 1 20c8 9 10 25 4 37-7 14-20 21-39 21S43 91 37 75c-5-13 1-29 14-38Z"
          fill="#95B9A5"
          stroke="#4F7160"
          strokeLinejoin="round"
          strokeWidth="3"
        />
        <circle cx="62" cy="55" r="6" fill="#FFFDF8" />
        <circle cx="92" cy="55" r="6" fill="#FFFDF8" />
        <circle cx="63" cy="56" r="2.5" fill="#344B40" />
        <circle cx="91" cy="56" r="2.5" fill="#344B40" />
        <path d="M66 74c8 8 17 8 24 0" stroke="#4F7160" strokeLinecap="round" strokeWidth="3" />
        <path d="m43 52-12-8m87 7 12-9" stroke="#D98569" strokeLinecap="round" strokeWidth="4" />
      </svg>
    )
  }

  if (game.previewType === 'thought-path') {
    return (
      <svg viewBox="0 0 160 110" fill="none" aria-hidden="true">
        <path
          d="M37 68c11-32 31-37 47-14 16 24 30 18 42-12"
          stroke="#53786C"
          strokeDasharray="5 6"
          strokeLinecap="round"
          strokeWidth="3"
        />
        <circle cx="37" cy="68" r="13" fill="#FFFDF8" />
        <circle cx="84" cy="54" r="13" fill="#FFFDF8" />
        <circle cx="126" cy="42" r="13" fill="#FFFDF8" />
        <path
          d="m31 68 4 4 7-8m36-10 4 4 7-8m31-8 4 4 7-8"
          stroke="#D18D6C"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        />
        <path d="M48 91h64" stroke="#D3AA76" strokeLinecap="round" strokeWidth="3" />
      </svg>
    )
  }

  if (game.previewType === 'values-garden') {
    return (
      <svg viewBox="0 0 160 110" fill="none" aria-hidden="true">
        <path
          d="M80 82V42m0 29c-19 0-28-10-28-28 18 0 28 10 28 28Zm0-17c0-18 10-28 28-28 0 18-10 28-28 28Z"
          stroke="#517460"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="4"
        />
        <path
          d="M42 84h76"
          stroke="#C39068"
          strokeLinecap="round"
          strokeWidth="4"
        />
        <circle cx="43" cy="34" r="6" fill="#E8B36B" />
        <circle cx="116" cy="68" r="5" fill="#D98569" />
        <path
          d="m108 85 5 5 9-11"
          stroke="#D98569"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="3"
        />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 160 110" fill="none" aria-hidden="true">
      <path
        d="M45 75h68a19 19 0 0 0 0-38 28 28 0 0 0-53-4 22 22 0 0 0-15 42Z"
        fill="#FFFDF8"
      />
      <path
        d="M67 58c4 3 8 3 12 0m8 0c4 3 8 3 12 0m-25 12c5 4 11 4 16 0"
        stroke="#53786C"
        strokeLinecap="round"
        strokeWidth="2.5"
      />
      <path
        d="M75 86c-4 4-4 8 0 12m14-12c-4 4-4 8 0 12"
        stroke="#D18D6C"
        strokeLinecap="round"
        strokeWidth="3"
      />
      <circle cx="121" cy="26" r="6" fill="#E8B36B" />
    </svg>
  )
}

function durationLabel(minutes: number) {
  return `${minutes} min`
}

export default function GameCard({ game }: { game: TherapeuticGame }) {
  return (
    <article className="game-card activity-game-card">
      <div className={`game-artwork artwork-${game.previewType}`}>
        <GameCover game={game} />
        <span className="activity-format-pill">Interactive game</span>
        <span className="game-duration">
          {durationLabel(game.durationMinutes)}
        </span>
      </div>
      <div className="game-card-content activity-game-card-content">
        <span
          className={`game-category${game.category === 'Creative and Art-Based Games' ? ' game-category-creative' : ''}`}
        >
          {game.category ?? 'Therapeutic Activities'}
        </span>
        <h3>{game.title}</h3>
        <p className="game-card-description">{game.shortDescription}</p>
        <div className="activity-game-card-footer">
          <span className="activity-game-card-meta">
            {game.formats.join(' · ')}
          </span>
          <a
            aria-label={`View details for ${game.title}`}
            className="game-detail-link activity-explore-link"
            href={`#game/${game.id}`}
          >
            Explore activity <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </article>
  )
}
