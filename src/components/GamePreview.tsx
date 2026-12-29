import type { TherapeuticGame } from '../types/game'

const previewContent = {
  'weather-check-in': {
    label: 'Choose a weather symbol',
    options: ['Sunny', 'Cloudy', 'Rainy', 'A mix'],
    accent: 'preview-weather',
  },
  'thought-path': {
    label: 'What might be another explanation?',
    options: ['They are busy', 'Ask a question', 'Not sure yet'],
    accent: 'preview-thought',
  },
  'values-garden': {
    label: 'Pick something you would like to grow',
    options: ['Kindness', 'Curiosity', 'Rest', 'Something else'],
    accent: 'preview-garden',
  },
  'creative-drawing': {
    label: 'What would you like to make today?',
    options: ['Draw', 'Try a shape', 'Explore colors'],
    accent: 'preview-garden',
  },
  'feelings-monster': {
    label: 'What would your monster look like?',
    options: ['Choose a body', 'Mix and match', 'Add details'],
    accent: 'preview-thought',
  },
  'emotion-explorer': {
    label: 'Which zone would you like to visit?',
    options: ['Garden of Calm', 'Sunspire', 'Willow Glen'],
    accent: 'preview-garden',
  },
} as const

export default function GamePreview({ game }: { game: TherapeuticGame }) {
  const content = previewContent[game.previewType]

  return (
    <div className={`game-preview ${content.accent}`}>
      <div className="preview-topline">
        <span className="preview-step">A small preview</span>
        <span className="preview-progress" aria-label="Step 1 of 3">
          <span />
          <span />
          <span />
        </span>
      </div>
      <p className="preview-question">{content.label}</p>
      <div className="preview-choice-list">
        {content.options.map((option) => (
          <span className="preview-choice" key={option}>
            {option}
          </span>
        ))}
      </div>
      <p className="preview-footnote">
        Sample screen only. Choices here are not saved.
      </p>
    </div>
  )
}
