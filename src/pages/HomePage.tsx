import { sampleGames } from '../data/games'
import { getApprovedGames } from '../types/game'
import { BrandMark } from '../components/SiteHeader'
import useAuth from '../auth/useAuth'

const featuredGames = getApprovedGames(sampleGames).slice(0, 4)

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
            <a
              aria-current={activePage === 'therapist' ? 'page' : undefined}
              className={`pp-nav-link${activePage === 'therapist' ? ' pp-nav-link-active' : ''}`}
              href={therapistPortalHref}
            >
              Therapist Portal
            </a>
          </div>
          <div className="pp-nav-actions">
            <a className="pp-button pp-button-ghost" href="#library">
              Explore games
            </a>
            <a className="pp-button pp-button-primary" href={therapistPortalHref}>
              Get started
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
              Explore therapist-designed resources and interactive games that
              bring creativity, connection, and skill-building into therapy.
            </p>
            <div className="pp-hero-actions">
              <a className="pp-button pp-button-primary pp-button-large" href="#library">
                Explore the Library
              </a>
              <a className="pp-button pp-button-ghost pp-button-large" href="#how-it-works">
                See How It Works
              </a>
            </div>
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
                <span className="pp-trust-label">Secure clinician accounts</span>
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
              Games designed for real therapeutic goals
            </h2>
           <p className="pp-section-description">
  Browse a collection of activities created to support growth, connection,
  and therapeutic goals. Open a game to preview it or launch it in a session.
</p>
          </div>
          <div className="pp-game-grid">
            {featuredGames.map((game) => (
              <article key={game.id} className="pp-game-card">
                <div className="pp-game-visual">
                  <GameIcon type={game.previewType} />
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
                    <span className="pp-meta-item">{game.formats.join(' / ')}</span>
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
              Browse all games<span aria-hidden="true"> →</span>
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
           <h2 className="pp-heading">Explore your therapeutic workspace</h2>
<p className="pp-cta-body">
  Sign in or create an account to discover games, activities, and resources.
  <br />
  Start exploring, find what resonates with your clients, and make it part of
  <br />
  your next session.
</p>
          </div>
          <div className="pp-cta-actions">
            <a className="pp-button pp-button-primary pp-button-large" href="#therapist/register">
              Create an account
            </a>
            <a className="pp-button pp-button-ghost pp-button-large" href="#library">
              Browse games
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
            <a href={therapistPortalHref}>Therapist Portal</a>
            <a href="#featured">Featured Games</a>
          </nav>
          <p className="pp-footer-text">
            A gentle space for play, reflection, and connection. Designed for
            therapists and the clients they serve.
          </p>
        </div>
      </footer>
    </section>
  )
}

function GameIcon({ type }: { type: string }) {
  return (
    <div className="pp-game-icon">
      {type === 'weather-check-in' && (
        <>
          <svg className="pp-icon-weather" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 10a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6M5 10v-1a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1z" />
            <path d="M13 10v2m-4-2h2m-8 2v2m4-2h2" />
          </svg>
        </>
      )}
      {type === 'thought-path' && (
        <>
          <svg className="pp-icon-thought" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="6" cy="6" r="1" />
            <circle cx="12" cy="12" r="1" />
            <circle cx="18" cy="18" r="1" />
            <path d="M7 7L11 11M13 13L17 17" />
          </svg>
        </>
      )}
      {type === 'values-garden' && (
        <>
          <svg className="pp-icon-garden" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 2v8m0 8l-4-4m4 4l4-4m-4 4v-4" />
            <path d="M8 20a4 4 0 0 0 8 0M12 16a2 2 0 0 0-2-2v-2a2 2 0 1 1 4 0v2a2 2 0 0 0-2 2" />
          </svg>
        </>
      )}
      {type === 'creative-drawing' && (
        <>
          <svg className="pp-icon-drawing" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <path d="M8 8l4 4m-2 0l2-2" />
          </svg>
        </>
      )}
      {type === 'feelings-monster' && (
        <>
          <svg className="pp-icon-monster" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="10" r="5" />
            <circle cx="9" cy="8" r="1" />
            <circle cx="15" cy="8" r="1" />
            <path d="M9 13Q12 16 15 13" />
          </svg>
        </>
      )}
      {![
        'weather-check-in',
        'thought-path',
        'values-garden',
        'creative-drawing',
        'feelings-monster',
      ].includes(type) && (
        <svg className="pp-icon-default" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v20M2 12h20" />
        </svg>
      )}
    </div>
  )
}

const steps = [
  {
    number: '01',
    title: 'Explore the library',
    body:
      'Browse therapeutic games organized by modality, goal, and age group. Each activity includes facilitator notes so you can lead with intention.',
  },
  {
    number: '02',
    title: 'Choose an activity',
    body:
      'Preview any game to see how it works, then launch it in a session or share it with your client through a local demo invitation.',
  },
  {
    number: '03',
    title: 'Play and reflect together',
    body:
      'Clients join without creating an account. You facilitate the experience, observe, and support the moments that matter most.',
  },
]

const benefits = [
  {
    label: 'Emotional expression',
    title: 'Feelings, without pressure',
    body:
      'Activities like Feelings Weather Report help clients name and explore emotions at their own pace.',
    color: 'forest',
  },
  {
    label: 'Creativity & play',
    title: 'An open-ended art studio',
    body:
      'Creative Drawing Studio gives clients a judgment-free canvas to experiment with color, marks, and imagination.',
    color: 'sage',
  },
  {
    label: 'Connection',
    title: 'Shared play, together',
    body:
      'Local shared-session demos let therapists and clients play side by side in real time, building rapport through activity.',
    color: 'peach',
  },
  {
    label: 'Therapist-guided',
    title: 'Facilitated by you',
    body:
      'Every game includes facilitator notes so you can lead sessions intentionally and adapt to each client’s needs.',
    color: 'lavender',
  },
]
