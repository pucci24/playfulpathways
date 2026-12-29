import { useState } from 'react'
import GameCard from '../components/GameCard'
import LibraryFilters from '../components/LibraryFilters'
import { REVIEW_NOTICE } from '../data/games'
import { AGE_GROUPS, GAME_CATEGORIES, getApprovedGames } from '../types/game'
import { EMPTY_LIBRARY_FILTERS } from '../types/filters'
import type { LibraryFiltersState } from '../types/filters'
import type {
  TherapeuticGame,
  TherapeuticGoal,
  TherapeuticModality,
} from '../types/game'

const ACTIVITY_CATEGORIES = [
  'All Resources',
  'Emotional Regulation',
  'Mindfulness',
  'DBT Skills',
  'Communication',
  'Relationships',
  'Self-Discovery',
  'Coping Skills',
] as const

type ActivityCategory = (typeof ACTIVITY_CATEGORIES)[number]

interface ActivityCategoryMatcher {
  goals?: readonly TherapeuticGoal[]
  modalities?: readonly TherapeuticModality[]
}

const CATEGORY_MATCHERS: Partial<
  Record<ActivityCategory, ActivityCategoryMatcher>
> = {
  'Emotional Regulation': {
    goals: [
      'Emotional identification',
      'Emotional regulation',
      'Emotional awareness',
      'Emotional expression',
      'Anxiety management',
      'Distress tolerance',
      'Anger management',
      'Impulse control',
    ],
  },
  Mindfulness: {
    goals: ['Emotional awareness', 'Relaxation'],
    modalities: ['Mindfulness'],
  },
  'DBT Skills': {
    goals: ['Emotional regulation', 'Distress tolerance', 'Impulse control'],
    modalities: ['DBT'],
  },
  Communication: {
    goals: ['Communication', 'Social skills'],
  },
  Relationships: {
    goals: ['Boundaries', 'Social skills', 'Grief and loss'],
  },
  'Self-Discovery': {
    goals: ['Self-esteem', 'Emotional awareness', 'Self-expression', 'Resilience'],
  },
  'Coping Skills': {
    goals: ['Coping skills', 'Anxiety management', 'Distress tolerance', 'Relaxation'],
  },
}

function matchesSearch(game: TherapeuticGame, query: string) {
  const searchText = [
    game.title,
    ...(game.otherTitles ?? []),
    game.category,
    game.shortDescription,
    game.description,
    ...game.modalities,
    ...game.goals,
    ...game.skills,
    ...game.therapistInstructions,
    game.clientInstructions,
    game.activityContent,
    game.thumbnailLabel,
  ]
    .join(' ')
    .toLocaleLowerCase()

  return searchText.includes(query.trim().toLocaleLowerCase())
}

function matchesCategory(
  game: TherapeuticGame,
  category: ActivityCategory,
) {
  if (category === 'All Resources') return true

  const matcher = CATEGORY_MATCHERS[category]
  if (!matcher) return false

  return Boolean(
    game.goals.some((goal) => matcher.goals?.includes(goal)) ||
      game.modalities.some((modality) =>
        matcher.modalities?.includes(modality),
      ),
  )
}

function hasOneSelected<T>(gameValues: T[], selectedValues: T[]) {
  return (
    selectedValues.length === 0 ||
    selectedValues.some((selected) => gameValues.includes(selected))
  )
}

function matchesDuration(minutes: number, duration: string) {
  switch (duration) {
    case 'under-10':
      return minutes < 10
    case '10-20':
      return minutes >= 10 && minutes <= 20
    case 'over-20':
      return minutes > 20
    default:
      return true
  }
}

function matchesFilters(game: TherapeuticGame, filters: LibraryFiltersState) {
  return (
    (!filters.category ||
      (game.category ?? 'Therapeutic Activities') === filters.category) &&
    hasOneSelected(game.modalities, filters.modalities) &&
    hasOneSelected(game.goals, filters.goals) &&
    hasOneSelected(game.ageGroups, filters.ageGroups) &&
    (!filters.format || game.formats.includes(filters.format)) &&
    matchesDuration(game.durationMinutes, filters.duration) &&
    (!filters.difficulty || game.difficulty === filters.difficulty) &&
    (!filters.playMode || game.playMode === filters.playMode)
  )
}

export default function GamesLibraryPage({
  games,
}: {
  games: TherapeuticGame[]
}) {
  const [query, setQuery] = useState('')
  const [filters, setFilters] =
    useState<LibraryFiltersState>(EMPTY_LIBRARY_FILTERS)
  const [activeCategory, setActiveCategory] =
    useState<ActivityCategory>('All Resources')
  const approvedGames = getApprovedGames(games)
  const visibleGames = approvedGames.filter(
    (game) =>
      matchesSearch(game, query) &&
      matchesCategory(game, activeCategory) &&
      matchesFilters(game, filters),
  )

  const clearAll = () => {
    setQuery('')
    setActiveCategory('All Resources')
    setFilters(EMPTY_LIBRARY_FILTERS)
  }

  return (
  <section
    className="library-page page-container activity-library-page"
    id="library"
  >
    <div className="page-heading library-page-heading activity-library-heading pp-page-hero">
      <div>
        <a className="back-link" href="#home">
          ← Home
        </a>
        <p className="eyebrow">Therapeutic activities and resources</p>
        <h1>Explore the Library</h1>
        <p className="page-intro">
          Worksheets, games and drawing activities to do together, on one
          screen or two.
        </p>
      </div>
    </div>

      <div className="demo-banner activity-library-demo-banner" role="note">
        <span aria-hidden="true">✦</span>
        <p>{REVIEW_NOTICE}</p>
      </div>

      <div className="library-search-row activity-search-row">
        <label className="search-field activity-search-field" htmlFor="activity-search">
          <span className="search-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <circle
                cx="10.8"
                cy="10.8"
                r="6.3"
                stroke="currentColor"
                strokeWidth="1.7"
              />
              <path
                d="m15.5 15.5 4.1 4.1"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="visually-hidden">Search activities and resources</span>
          <input
            id="activity-search"
            onChange={(event) => setQuery(event.currentTarget.value)}
            placeholder="Search activities, goals, or keywords"
            type="search"
            value={query}
          />
          {query && (
            <button
              aria-label="Clear search"
              className="search-clear"
              onClick={() => setQuery('')}
              type="button"
            >
              ×
            </button>
          )}
        </label>
        <span className="result-count" aria-live="polite">
          {visibleGames.length}{' '}
          {visibleGames.length === 1 ? 'activity' : 'activities'}
        </span>
      </div>

      <nav
        aria-label="Activity categories"
        className="activity-category-nav"
      >
        {ACTIVITY_CATEGORIES.map((category) => (
          <button
            aria-pressed={activeCategory === category}
            className={`activity-category-button${activeCategory === category ? ' is-active' : ''}`}
            key={category}
            onClick={() => setActiveCategory(category)}
            type="button"
          >
            {category}
          </button>
        ))}
      </nav>

      <div className="library-layout activity-library-layout">
        <LibraryFilters
          ageGroups={AGE_GROUPS.filter((age) => approvedGames.some((game) => game.ageGroups.includes(age)))}
          categories={GAME_CATEGORIES.filter((category) => approvedGames.some((game) => game.category === category))}
          filters={filters}
          onChange={setFilters}
          onClear={clearAll}
        />
        <div className="library-results">
          {visibleGames.length > 0 ? (
            <div className="game-grid">
              {visibleGames.map((game) => (
                <GameCard game={game} key={game.id} />
              ))}
            </div>
          ) : (
            <div className="empty-results">
              <span aria-hidden="true">✿</span>
              {approvedGames.length === 0 ? (
                <>
                  <h2>No published activities yet</h2>
                  <p>
                    Activities approved by an administrator will appear here.
                  </p>
                  {(query.length > 0 ||
                    activeCategory !== 'All Resources') && (
                    <button
                      className="secondary-button"
                      onClick={clearAll}
                      type="button"
                    >
                      Clear search
                    </button>
                  )}
                </>
              ) : (
                <>
                  <h2>No activities found</h2>
                  <p>
                    Try another search or category, or clear your filters to
                    see more activities.
                  </p>
                  <button
                    className="secondary-button"
                    onClick={clearAll}
                    type="button"
                  >
                    Clear search and filters
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
