import { builtInGames } from '../data/games'
import { GameArt } from '../components/GameCard'
import { BrandMark } from '../components/SiteHeader'
import useAuth from '../auth/useAuth'
import { ageLabel, KITE_JOIN_URL, KITE_URL } from '../lib/launch'

const FEATURED = ['feelings-monster', 'talk-tower', 'weather-report', 'emotion-explorer']
const featuredGames = FEATURED.flatMap((id) => builtInGames.filter((game) => game.id === id))

export default function HomePage({
  activePage,
}: {
  activePage: 'home' | 'library' | 'therapist' | 'admin'
}) {
  const { user } = useAuth()
  const therapistPortalHref = user ? '#therapist/overview' : '#therapist/login'

  return (
    <section className="pp-page" id="home">
      <nav className="pp-nav">
        <div className="pp-nav-inner">
          <a className="pp-brand" href="#home" aria-label="Playful Pathways home">
            <BrandMark />
            <span>Playful Pathways</span>
          </a>
          <div className="pp-nav-links">
            <a
              aria-current={activePage === 'home' ? 'page' : undefined}
              className={`pp-nav-link${activePage === 'home' ? ' pp-nav-link-active' : ''}`}
              href="#home"
            >
              Home
            </a>
            <a
              aria-current={activePage === 'library' ? 'page' : undefined}
              className={`pp-nav-link${activePage === 'library' ? ' pp-nav-link-active' : ''}`}
              href="#library"
            >
              Games Library
            </a>
            <a className="pp-nav-link" href={KITE_URL}>
              Session Room
            </a>
            <a
              aria-current={activePage === 'therapist' ? 'page' : undefined}
              className={`pp-nav-link${activePage === 'therapist' ? ' pp-nav-link-active' : ''}`}
              href={therapistPortalHref}
            >
              Therapist Portal
            </a>
          </div>
          <div className="pp-nav-actions">
            <a className="pp-button pp-button-ghost" href={KITE_JOIN_URL}>
              Join a session
            </a>
            <a className="pp-button pp-button-primary" href="#library">
              Explore activities
            </a>
          </div>
        </div>
      </nav>

      <header className="pp-hero">
        <div className="pp-hero-inner">
          <div className="pp-hero-copy">
            <div className="pp-hero-eyebrow">
              <span aria-hidden="true">✦</span>
              Interactive tools and resources for therapy
            </div>
            <h1 className="pp-hero-title">
              Better sessions start with better <em>tools</em>.
            </h1>
            <p className="pp-hero-description">
              Worksheets, games and drawing activities for therapists and kids
              to do together, side by side on one screen or live on two.
            </p>
            <div className="pp-hero-actions">
              <a className="pp-button pp-button-primary pp-button-large" href="#library">
                Explore the Library
              </a>
              <a className="pp-button pp-button-ghost pp-button-large" href="#how-it-works">
                See How It Works
              </a>
            </div>
            <p className="pp-hero-join">
              Have a room code? <a href={KITE_JOIN_URL}>Join a session</a>
            </p>
            <ul className="pp-hero-trust">
              <li className="pp-trust-item">
                <svg className="pp-trust-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="m12 3 7 3v5c0 4.5-2.9 7.7-7 10-4.1-2.3-7-5.5-7-10V6l7-3Z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                  <path
                    d="m9 12 2 2 4-4"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="pp-trust-label">Work stays on your device</span>
              </li>
              <li className="pp-trust-item">
                <svg className="pp-trust-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                  <path
                    d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="pp-trust-label">Therapist-guided activities</span>
              </li>
              <li className="pp-trust-item">
                <svg className="pp-trust-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <circle cx="10" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.6" />
                  <path
                    d="M16 4.7a3.5 3.5 0 0 1 0 6.6M17.5 15h.5a3 3 0 0 1 3 3v2"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="pp-trust-label">No client accounts needed</span>
              </li>
            </ul>
          </div>
          <div className="pp-hero-visual" aria-hidden="true">
            <div className="pp-resource-stage">
              <div className="pp-resource-halo" />
              <article className="pp-resource-card pp-resource-card--prompt">
                <div className="pp-resource-card-heading">
                  <span className="pp-resource-icon pp-resource-icon--blue">
                    <svg viewBox="0 0 24 24" fill="none">
                      <path
                        d="M5 5.75A2.75 2.75 0 0 1 7.75 3h8.5A2.75 2.75 0 0 1 19 5.75v5.5A2.75 2.75 0 0 1 16.25 14H11l-4.5 3v-3.15A2.75 2.75 0 0 1 5 11.25v-5.5Z"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M9 8.5h6M9 11h4"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  <span className="pp-resource-kicker">Conversation prompt</span>
                </div>
                <p className="pp-prompt-copy">
                  What helps you feel understood?
                </p>
                <span className="pp-prompt-caption">A question to explore together</span>
              </article>

              <article className="pp-resource-card pp-resource-card--activity">
                <span className="pp-resource-kicker">Creative activity</span>
                <div className="pp-activity-art">
                  <span className="pp-activity-sun" />
                  <span className="pp-activity-hill pp-activity-hill--back" />
                  <span className="pp-activity-hill pp-activity-hill--front" />
                </div>
                <p className="pp-activity-title">Build a calm place</p>
              </article>

              <article className="pp-resource-card pp-resource-card--checkin">
                <div className="pp-checkin-heading">
                  <span className="pp-checkin-mark">
                    <svg viewBox="0 0 24 24" fill="none">
                      <path
                        d="M12 3.5v2m0 13v2m8.5-8.5h-2m-13 0h-2m14.01-6.01-1.42 1.42M7.91 16.09l-1.42 1.42m11.02 0-1.42-1.42M7.91 7.91 6.49 6.49"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                      <circle
                        cx="12"
                        cy="12"
                        r="5.25"
                        stroke="currentColor"
                        strokeWidth="1.6"
                      />
                    </svg>
                  </span>
                  <div>
                    <span className="pp-resource-kicker">Emotion check-in</span>
                    <p className="pp-checkin-title">How are you feeling today?</p>
                  </div>
                </div>
                <div className="pp-feeling-options">
                  <div className="pp-feeling-option">
                    <span className="pp-feeling-face pp-feeling-face--calm">
                      <svg viewBox="0 0 32 32" fill="none">
                        <circle cx="16" cy="16" r="15" fill="currentColor" />
                        <circle cx="11" cy="13" r="1.2" fill="#43594D" />
                        <circle cx="21" cy="13" r="1.2" fill="#43594D" />
                        <path d="M11 19c1.4 2 2.9 3 5 3s3.6-1 5-3" stroke="#43594D" strokeWidth="1.6" strokeLinecap="round" />
                      </svg>
                    </span>
                    <span>Calm</span>
                  </div>
                  <div className="pp-feeling-option">
                    <span className="pp-feeling-face pp-feeling-face--unsure">
                      <svg viewBox="0 0 32 32" fill="none">
                        <circle cx="16" cy="16" r="15" fill="currentColor" />
                        <circle cx="11" cy="13" r="1.2" fill="#43594D" />
                        <circle cx="21" cy="13" r="1.2" fill="#43594D" />
                        <path d="M12 20h8" stroke="#43594D" strokeWidth="1.6" strokeLinecap="round" />
                      </svg>
                    </span>
                    <span>Unsure</span>
                  </div>
                  <div className="pp-feeling-option">
                    <span className="pp-feeling-face pp-feeling-face--bright">
                      <svg viewBox="0 0 32 32" fill="none">
                        <circle cx="16" cy="16" r="15" fill="currentColor" />
                        <circle cx="11" cy="13" r="1.2" fill="#43594D" />
                        <circle cx="21" cy="13" r="1.2" fill="#43594D" />
                        <path d="M10.5 18.5c1.5 2.8 3.4 4 5.5 4s4-1.2 5.5-4" stroke="#43594D" strokeWidth="1.6" strokeLinecap="round" />
                      </svg>
                    </span>
                    <span>Hopeful</span>
                  </div>
                </div>
                <div className="pp-checkin-foot">
                  <span className="pp-checkin-dot" />
                  Start wherever you are
                </div>
              </article>
            </div>
          </div>
        </div>
      </header>

      <section className="pp-featured" id="featured">
        <div className="pp-section-inner">
          <div className="pp-section-header">
            <span className="pp-eyebrow">Featured activities</span>
            <h2 className="pp-heading">
              {builtInGames.length} activities, with a goal behind each one
            </h2>
            <p className="pp-section-description">
              They’re adapted from CBT, DBT, play therapy and mindfulness, and
              the wording changes for little kids, kids and teens.
            </p>
          </div>
          <div className="pp-game-grid">
            {featuredGames.map((game) => (
              <article key={game.id} className="pp-game-card">
                <div className="pp-game-visual">
                  <GameArt game={game} />
                  <span className="pp-game-tag">
                    {game.category ?? 'Therapeutic Activities'}
                  </span>
                </div>
                <div className="pp-game-content">
                  <h3 className="pp-game-title">{game.title}</h3>
                  <p className="pp-game-description">{game.shortDescription}</p>
                  <div className="pp-game-meta">
                    <span className="pp-meta-item">{game.durationMinutes} min</span>
                    <span className="pp-meta-divider" aria-hidden="true">•</span>
                    <span className="pp-meta-item">{ageLabel(game)}</span>
                  </div>
                </div>
                <a
                  href={`#game/${game.id}`}
                  className="pp-game-link"
                  aria-label={`View details for ${game.title}`}
                >
                  View details<span aria-hidden="true"> →</span>
                </a>
              </article>
            ))}
          </div>
          <div className="pp-featured-actions">
            <a className="pp-button pp-button-outline" href="#library">
              Browse all activities<span aria-hidden="true"> →</span>
            </a>
          </div>
        </div>
      </section>

      <section className="pp-how-it-works" id="how-it-works">
        <div className="pp-section-inner">
          <div className="pp-section-header">
            <span className="pp-eyebrow">How it works</span>
            <h2 className="pp-heading">From discovery to shared play</h2>
          </div>
          <div className="pp-steps">
            {steps.map((step) => (
              <article key={step.number} className="pp-step">
                <div className="pp-step-badge">{step.number}</div>
                <div className="pp-step-connector" />
                <h3 className="pp-step-title">{step.title}</h3>
                <p className="pp-step-body">{step.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>


      <section className="pp-benefits">
        <div className="pp-section-inner">
          <div className="pp-section-header">
            <span className="pp-eyebrow">Why this platform</span>
            <h2 className="pp-heading">Built for the moments that matter</h2>
          </div>
          <div className="pp-benefit-grid">
            {benefits.map((benefit) => (
              <article
                key={benefit.label}
                className={`pp-benefit-card pp-benefit-card--${benefit.color}`}
              >
                <div className="pp-benefit-icon" />
                <span className="pp-benefit-label">{benefit.label}</span>
                <h3 className="pp-benefit-title">{benefit.title}</h3>
                <p className="pp-benefit-body">{benefit.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="pp-cta">
        <div className="pp-cta-inner">
          <div className="pp-cta-copy">
            <span className="pp-eyebrow">Ready to begin?</span>
            <h2 className="pp-heading">Pick something for your next session</h2>
            <p className="pp-cta-body">
              You don’t need an account. Choose an activity, or open the session
              room and add a child’s first name to start.
            </p>
          </div>
          <div className="pp-cta-actions">
            <a className="pp-button pp-button-primary pp-button-large" href="#library">
              Browse activities
            </a>
            <a className="pp-button pp-button-ghost pp-button-large" href={KITE_URL}>
              Open the session room
            </a>
          </div>
        </div>
      </section>

      <footer className="pp-footer">
        <div className="pp-footer-inner">
          <div className="pp-footer-brand">
            <BrandMark />
            <span>Playful Pathways</span>
          </div>
          <nav className="pp-footer-nav" aria-label="Footer navigation">
            <a href="#home">Home</a>
            <a href="#library">Games Library</a>
            <a href={KITE_URL}>Session Room</a>
            <a href={therapistPortalHref}>Therapist Portal</a>
          </nav>
          <p className="pp-footer-text">
            A gentle space for play, reflection, and connection.
          </p>
        </div>
      </footer>
    </section>
  )
}

const steps = [
  {
    number: '01',
    title: 'Choose an activity',
    body:
      'Browse by topic, goal, age or time. Each activity has notes on why it helps and how to use it.',
  },
  {
    number: '02',
    title: 'Open it in the session room',
    body:
      'Pick the child it’s for and the wording fits their age. Everything they do is saved in your browser.',
  },
  {
    number: '03',
    title: 'Work on it together',
    body:
      'Share one screen, or start a live session. The child joins with a room code, no account needed, and you both type, draw and play at once.',
  },
]

const benefits = [
  {
    label: 'Emotional expression',
    title: 'Feelings, without pressure',
    body:
      'Activities like Feelings Weather Report help kids name and explore emotions at their own pace.',
    color: 'forest',
  },
  {
    label: 'Creativity and play',
    title: 'Room to make things',
    body:
      'Draw with crayons, shapes and stickers, build a Feelings Monster, or stack a Talk Tower. Pictures can be downloaded to keep.',
    color: 'sage',
  },
  {
    label: 'Connection',
    title: 'Live on two devices',
    body:
      'See each other’s writing, drawing and moves as they happen. You decide who comes in and which page is open.',
    color: 'peach',
  },
  {
    label: 'Therapist-guided',
    title: 'Plans, progress and notes',
    body:
      'Follow a suggested session plan, look back at dated copies, and keep your own notes beside each child’s work.',
    color: 'lavender',
  },
]
