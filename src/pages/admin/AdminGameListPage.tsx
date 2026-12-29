import { useMemo, useState } from 'react'
import {
  GAME_STATUSES,
  GAME_STATUS_LABELS,
  getAllowedStatusTransitions,
  type GameStatus,
  type TherapeuticGame,
} from '../../types/game'

export type AdminGameListView =
  | 'all'
  | 'pending-review'
  | 'approved'
  | 'archived'

const viewCopy: Record<AdminGameListView, { title: string; description: string }> = {
  all: {
    title: 'Game Library',
    description: 'Create, update, and organize every game in your library.',
  },
  'pending-review': {
    title: 'Pending Review',
    description: 'Review submitted games before they become therapist-visible.',
  },
  approved: {
    title: 'Approved Games',
    description: 'These games are available in the therapist-facing library.',
  },
  archived: {
    title: 'Archived Games',
    description: 'Archived games are hidden from therapists until restored.',
  },
}

function formatUpdatedAt(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(date)
}

export default function AdminGameListPage({
  games,
  view,
  onStatusChange,
  onDuplicate,
}: {
  games: TherapeuticGame[]
  view: AdminGameListView
  onStatusChange: (gameId: string, status: GameStatus) => void
  onDuplicate: (gameId: string) => void
}) {
  const [query, setQuery] = useState('')
  const copy = viewCopy[view]
  const visibleGames = useMemo(() => {
    const scopedGames =
      view === 'all' ? games : games.filter((game) => game.status === view)
    const normalizedQuery = query.trim().toLocaleLowerCase()
    return scopedGames
      .filter(
        (game) =>
          game.title.toLocaleLowerCase().includes(normalizedQuery) ||
          game.shortDescription.toLocaleLowerCase().includes(normalizedQuery),
      )
      .sort((first, second) => first.title.localeCompare(second.title))
  }, [games, query, view])

  return (
    <div className="admin-page">
      <div className="admin-page-heading pp-page-hero">
        <div>
          <p className="admin-eyebrow">Manage your collection</p>
          <h1>{copy.title}</h1>
          <p>{copy.description}</p>
        </div>
        <a className="admin-primary-button" href="#admin/create">
          <span aria-hidden="true">+</span> Create a game
        </a>
      </div>

      <div className="admin-list-toolbar">
        <label className="admin-search" htmlFor="admin-game-search">
          <span aria-hidden="true">⌕</span>
          <span className="visually-hidden">Search administrator games</span>
          <input
            id="admin-game-search"
            onChange={(event) => setQuery(event.currentTarget.value)}
            placeholder="Search games..."
            type="search"
            value={query}
          />
        </label>
        <span className="admin-result-count">
          {visibleGames.length} {visibleGames.length === 1 ? 'game' : 'games'}
        </span>
      </div>

      {visibleGames.length > 0 ? (
        <div className="admin-game-table-wrap">
          <table className="admin-game-table">
            <thead>
              <tr>
                <th scope="col">Game</th>
                <th scope="col">Status</th>
                <th scope="col">Last updated</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleGames.map((game) => {
                const statusOptions = [
                  game.status,
                  ...getAllowedStatusTransitions(game.status),
                ]
                return (
                  <tr key={game.id}>
                    <td data-label="Game">
                      <div className="admin-table-game">
                        <span className="admin-table-art" aria-hidden="true">
                          ✦
                        </span>
                        <span>
                          <strong>{game.title}</strong>
                          <small>{game.shortDescription}</small>
                        </span>
                      </div>
                    </td>
                    <td data-label="Status">
                      <label className="visually-hidden" htmlFor={`status-${game.id}`}>
                        Change status for {game.title}
                      </label>
                      <select
                        className={`admin-status-select status-${game.status}`}
                        id={`status-${game.id}`}
                        onChange={(event) => {
                          const option = GAME_STATUSES.find(
                            (status) =>
                              status.value === event.currentTarget.value,
                          )
                          if (option) onStatusChange(game.id, option.value)
                        }}
                        value={game.status}
                      >
                        {statusOptions.map((status) => (
                          <option key={status} value={status}>
                            {GAME_STATUS_LABELS[status]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td data-label="Last updated">
                      {formatUpdatedAt(game.lastUpdated)}
                    </td>
                    <td data-label="Actions">
                      <div className="admin-row-actions">
                        <a href={`#admin/edit/${game.id}`}>Edit</a>
                        <a href={`#admin/preview/${game.id}`}>Preview</a>
                        <button
                          onClick={() => onDuplicate(game.id)}
                          type="button"
                        >
                          Duplicate
                        </button>
                        {game.status === 'archived' ? (
                          <button
                            onClick={() => onStatusChange(game.id, 'draft')}
                            type="button"
                          >
                            Restore
                          </button>
                        ) : (
                          <button
                            onClick={() => onStatusChange(game.id, 'archived')}
                            type="button"
                          >
                            Archive
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="admin-empty-state">
          <span aria-hidden="true">✿</span>
          <h2>{query ? 'No matching games' : 'Nothing here yet'}</h2>
          <p>
            {query
              ? 'Try another title or clear your search.'
              : view === 'pending-review'
                ? 'Games submitted for review will appear here.'
                : view === 'approved'
                  ? 'Games you approve will be listed here and in the therapist library.'
                  : view === 'archived'
                    ? 'Archived games are kept here and can be restored as drafts.'
                    : 'Create a game draft to start building your library.'}
          </p>
          {view === 'all' && !query && (
            <a className="admin-primary-button" href="#admin/create">
              <span aria-hidden="true">+</span> Create a game
            </a>
          )}
          {query && (
            <button
              className="admin-secondary-button"
              onClick={() => setQuery('')}
              type="button"
            >
              Clear search
            </button>
          )}
        </div>
      )}
    </div>
  )
}
