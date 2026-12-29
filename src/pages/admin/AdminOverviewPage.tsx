import { GAME_STATUS_LABELS, type TherapeuticGame } from '../../types/game'

function formatDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(date)
}

export default function AdminOverviewPage({
  games,
}: {
  games: TherapeuticGame[]
}) {
  const counts = {
    total: games.length,
    approved: games.filter((game) => game.status === 'approved').length,
    draft: games.filter((game) => game.status === 'draft').length,
    pending: games.filter((game) => game.status === 'pending-review').length,
  }
  const recentlyUpdated = [...games]
    .sort(
      (first, second) =>
        new Date(second.lastUpdated).getTime() -
        new Date(first.lastUpdated).getTime(),
    )
    .slice(0, 5)

  return (
    <div className="admin-page">
      <div className="admin-page-heading pp-page-hero">
        <div>
          <p className="admin-eyebrow">Your library at a glance</p>
          <h1>Overview</h1>
          <p>Manage your games and keep the review process moving.</p>
        </div>
        <a className="admin-primary-button" href="#admin/create">
          <span aria-hidden="true">+</span> Create a game
        </a>
      </div>

      <div className="admin-stat-grid">
        <article className="admin-stat-card stat-total">
          <span className="admin-stat-label">Total games</span>
          <strong>{counts.total}</strong>
          <span className="admin-stat-hint">Across all statuses</span>
        </article>
        <article className="admin-stat-card stat-approved">
          <span className="admin-stat-label">Approved games</span>
          <strong>{counts.approved}</strong>
          <a href="#admin/approved">Visible in the therapist library →</a>
        </article>
        <article className="admin-stat-card stat-draft">
          <span className="admin-stat-label">Drafts</span>
          <strong>{counts.draft}</strong>
          <a href="#admin/library">Keep building your ideas →</a>
        </article>
        <article className="admin-stat-card stat-pending">
          <span className="admin-stat-label">Pending review</span>
          <strong>{counts.pending}</strong>
          <a href="#admin/pending">Review before approval →</a>
        </article>
      </div>

      <section className="admin-panel recent-games-panel">
        <div className="admin-panel-heading">
          <div>
            <p className="admin-eyebrow">Latest changes</p>
            <h2>Recently updated games</h2>
          </div>
          <a className="admin-text-link" href="#admin/library">
            View all games <span aria-hidden="true">→</span>
          </a>
        </div>
        {recentlyUpdated.length > 0 ? (
          <div className="recent-game-list">
            {recentlyUpdated.map((game) => (
              <article className="recent-game-row" key={game.id}>
                <div className="recent-game-icon" aria-hidden="true">
                  ✦
                </div>
                <div className="recent-game-name">
                  <h3>{game.title}</h3>
                  <span>{formatDate(game.lastUpdated)}</span>
                </div>
                <span className={`admin-status status-${game.status}`}>
                  {GAME_STATUS_LABELS[game.status]}
                </span>
                <a
                  aria-label={`Edit ${game.title}`}
                  className="admin-row-link"
                  href={`#admin/edit/${game.id}`}
                >
                  Edit <span aria-hidden="true">→</span>
                </a>
              </article>
            ))}
          </div>
        ) : (
          <p className="admin-empty-copy">
            No games yet. Create a draft to start your library.
          </p>
        )}
      </section>

      <div className="admin-workflow-note">
        <span aria-hidden="true">✦</span>
        <p>
          <strong>Approval workflow:</strong> Drafts can be submitted for
          review. Only Approved games are shown in the therapist library.
          Editing an approved game returns it to Draft.
        </p>
      </div>
    </div>
  )
}
