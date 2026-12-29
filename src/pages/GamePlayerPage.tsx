import { useState } from 'react'
import SharedSessionBanner from '../components/SharedSessionBanner'
import useSharedGameState, {
  type SharedParticipantRole,
} from '../collaboration/useSharedGameState'
import type { TherapeuticGame } from '../types/game'

const playerContent = {
  'weather-check-in': {
    intro: 'Imagine how a character might describe their day.',
    prompt: 'What kind of weather would fit?',
    choices: ['Sunny', 'Cloudy', 'Rainy', 'A mix'],
  },
  'thought-path': {
    intro: 'Here is a made-up story about a character named Sam.',
    prompt: 'Sam gets a short reply to a message. What else could be true?',
    choices: ['The other person is busy', 'Sam could ask them', 'Not sure yet'],
  },
  'values-garden': {
    intro: 'Think of a character who wants to care for their garden.',
    prompt: 'What might they like to grow?',
    choices: ['Kindness', 'Curiosity', 'Rest', 'Something else'],
  },
  'creative-drawing': {
    intro: 'Explore colors, marks, and shapes at your own pace.',
    prompt: 'What would you like to create?',
    choices: ['Draw freely', 'Try a shape', 'Explore colors'],
  },
  'feelings-monster': {
    intro: 'Build a monster that is yours to imagine.',
    prompt: 'Which part would you like to choose?',
    choices: ['Body', 'Eyes', 'Something else'],
  },
  'emotion-explorer': {
    intro: 'Explore gentle emotion-themed zones with your creature.',
    prompt: 'Choose a zone to visit.',
    choices: ['Garden of Calm', 'Sunspire', 'Willow Glen'],
  },
} as const

export default function GamePlayerPage({
  game,
  sharedSessionId,
  sessionRole,
}: {
  game: TherapeuticGame
  sharedSessionId?: string
  sessionRole?: SharedParticipantRole
}) {
  const [previewChoice, setPreviewChoice] = useState('')
  const role = sessionRole ?? 'therapist'
  const shared = useSharedGameState<string>(sharedSessionId, role, '')
  const selectedChoice = sharedSessionId ? shared.value : previewChoice
  const content = playerContent[game.previewType]

  const choose = (choice: string) => {
    if (sharedSessionId) shared.setValue(choice)
    else setPreviewChoice(choice)
  }

  return (
    <section className="player-page page-container">
      {!sharedSessionId && (
        <div className="child-preview-banner">
          Preview only · Not a shared or secure game session
        </div>
      )}
      <div className="player-header">
        <a
          className="child-back-link"
          href={sharedSessionId ? '#home' : `#child-preview/${game.id}`}
        >
          ← {sharedSessionId ? 'Leave session' : 'Back'}
        </a>
        <span className="player-step-label">
          {sharedSessionId ? 'Shared activity' : 'A short activity preview'}
        </span>
      </div>
      {sharedSessionId && (
        <SharedSessionBanner
          clientConnected={shared.clientConnected}
          connectionError={shared.connectionError}
          role={role}
          sessionClosed={shared.sessionClosed}
          sessionId={sharedSessionId}
          therapistConnected={shared.therapistConnected}
        />
      )}
      <div className="player-card">
        <span className="player-flower" aria-hidden="true">
          ✿
        </span>
        <p className="player-intro">{content.intro}</p>
        <h1>{content.prompt}</h1>
        <div aria-label="Choose an answer" className="player-choices" role="group">
          {content.choices.map((choice) => (
            <button
              aria-pressed={selectedChoice === choice}
              className={`player-choice${selectedChoice === choice ? ' player-choice-selected' : ''}`}
              disabled={Boolean(sharedSessionId && shared.sessionClosed)}
              key={choice}
              onClick={() => choose(choice)}
              type="button"
            >
              {choice}
            </button>
          ))}
        </div>
        {selectedChoice && (
          <div className="player-response" role="status">
            You chose “{selectedChoice}.” You can change your choice or stop
            here.
          </div>
        )}
        <p className="player-privacy-note">
          {sharedSessionId
            ? 'Activity progress is shared only with the participants in this session and is removed after the session retention period.'
            : 'Your choice stays on this page and is not saved or sent anywhere.'}
        </p>
        {!sharedSessionId && (
          <a className="child-back-link" href={`#game/${game.id}`}>
            Leave preview
          </a>
        )}
      </div>
    </section>
  )
}
