import { useEffect, useRef, useState } from 'react'
import SharedSessionBanner from '../../components/SharedSessionBanner'
import useSharedGameState, {
  type SharedParticipantRole,
} from '../../collaboration/useSharedGameState'
import type { TherapeuticGame } from '../../types/game'
import MonsterIllustration from './MonsterIllustration'
import {
  DEFAULT_MONSTER,
  MONSTER_OPTIONS,
  randomMonster,
  type MonsterDesign,
  type MonsterPart,
} from './monsterDesign'
import { downloadBlob, exportSvgAsPng } from './imageExport'

const PART_SECTIONS: { value: MonsterPart; label: string }[] = [
  { value: 'bodyShape', label: 'Body shape' },
  { value: 'bodyColor', label: 'Body color' },
  { value: 'eyes', label: 'Eyes' },
  { value: 'mouth', label: 'Mouth, teeth & tongue' },
  { value: 'arms', label: 'Arms & hands' },
  { value: 'legs', label: 'Legs & feet' },
  { value: 'hornsEars', label: 'Horns & ears' },
  { value: 'wings', label: 'Wings' },
  { value: 'tail', label: 'Tail' },
  { value: 'accessory', label: 'Accessories' },
  { value: 'pattern', label: 'Patterns' },
  { value: 'decoration', label: 'Decorations' },
  { value: 'background', label: 'Background' },
]

const REFLECTION_PROMPTS = [
  'What feeling does your monster represent?',
  'What makes your monster feel this way?',
  'What helps your monster when it feels overwhelmed?',
  'What would your monster want someone else to understand?',
]

function PartPicker<Part extends MonsterPart>({
  part,
  label,
  value,
  onChoose,
}: {
  part: Part
  label: string
  value: MonsterDesign[Part]
  onChoose: (part: Part, value: MonsterDesign[Part]) => void
}) {
  const isColorPart = part === 'bodyColor' || part === 'background'
  return (
    <div aria-label={`${label} choices`} className="monster-option-grid" role="group">
      {MONSTER_OPTIONS[part].map((option) => (
        <button
          aria-pressed={value === option.value}
          className={`monster-option${value === option.value ? ' monster-option-selected' : ''}${isColorPart ? ' monster-color-option' : ''}`}
          key={option.value}
          onClick={() =>
            onChoose(part, option.value as MonsterDesign[Part])
          }
          type="button"
        >
          {isColorPart && (
            <span
              aria-hidden="true"
              className="monster-color-dot"
              style={{ backgroundColor: option.value }}
            />
          )}
          {option.label}
        </button>
      ))}
    </div>
  )
}

export default function FeelingsMonsterPage({
  game,
  sharedSessionId,
  sessionRole,
}: {
  game: TherapeuticGame
  sharedSessionId?: string
  sessionRole?: SharedParticipantRole
}) {
  const svgRef = useRef<SVGSVGElement>(null)
  const appliedRemoteRevision = useRef(0)
  const [design, setDesign] = useState<MonsterDesign>(DEFAULT_MONSTER)
  const [history, setHistory] = useState<MonsterDesign[]>([])
  const [activePart, setActivePart] = useState<MonsterPart>('bodyShape')
  const [showPrompts, setShowPrompts] = useState(false)
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const [notice, setNotice] = useState('')
  const shared = useSharedGameState<MonsterDesign>(
    sharedSessionId,
    sessionRole ?? 'therapist',
    DEFAULT_MONSTER,
  )

  useEffect(() => {
    if (
      sharedSessionId &&
      shared.remoteRevision > appliedRemoteRevision.current
    ) {
      setDesign(shared.value)
      appliedRemoteRevision.current = shared.remoteRevision
    }
  }, [shared.remoteRevision, shared.value, sharedSessionId])

  const setDesignAndShare = (nextDesign: MonsterDesign) => {
    setDesign(nextDesign)
    if (sharedSessionId) shared.setValue(nextDesign)
  }

  const updatePart = <Part extends MonsterPart>(
    part: Part,
    value: MonsterDesign[Part],
  ) => {
    setHistory([...history, design].slice(-30))
    setDesignAndShare({ ...design, [part]: value })
    setNotice('')
  }

  const undoChange = () => {
    const previous = history[history.length - 1]
    if (!previous) return
    setDesignAndShare(previous)
    setHistory(history.slice(0, -1))
    setNotice('Your last change was undone.')
  }

  const randomize = () => {
    setHistory([...history, design].slice(-30))
    setDesignAndShare(randomMonster())
    setNotice('A new mix of parts is ready. You can undo to return.')
  }

  const resetMonster = () => {
    setHistory([...history, design].slice(-30))
    setDesignAndShare(DEFAULT_MONSTER)
    setShowResetConfirm(false)
    setNotice('Your monster is back to its starting look.')
  }

  const downloadMonster = async () => {
    const svg = svgRef.current
    if (!svg) {
      setNotice('The monster image is not ready to export. Please try again.')
      return
    }

    try {
      const image = await exportSvgAsPng(svg)
      downloadBlob(image, 'my-feelings-monster.png')
      setNotice('Your monster was downloaded as a PNG image.')
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'Unknown error'
      setNotice(`Could not export the monster image: ${reason}`)
    }
  }

  const selectedPart = PART_SECTIONS.find((part) => part.value === activePart)

  return (
    <div className="creative-game-shell monster-builder-shell">
      <header className="creative-game-header">
        <a className="creative-back-link" href={`#game/${game.id}`}>
          ← Back to game details
        </a>
        <div className="creative-title-row">
          <div>
            <p className="creative-game-kicker">Creative and Art-Based Games</p>
            <h1>Build a Feelings Monster</h1>
          </div>
          <span className="monster-header-sparkle" aria-hidden="true">
            ✦
          </span>
        </div>
        <p className="creative-game-intro">
          Mix and match parts to make a monster that is yours. You decide what
          its colors and features mean.
        </p>
      </header>

      {sharedSessionId && (
        <SharedSessionBanner
          clientConnected={shared.clientConnected}
          connectionError={shared.connectionError}
          role={sessionRole ?? 'therapist'}
          sessionClosed={shared.sessionClosed}
          sessionId={sharedSessionId}
          therapistConnected={shared.therapistConnected}
        />
      )}

      <div className="monster-builder-layout">
        <section aria-label="Monster design" className="monster-builder-panel">
          <div className="creative-panel-heading">
            <span>01</span>
            <div>
              <h2>Choose a part</h2>
              <p>Keep, change, or remove parts as you go.</p>
            </div>
          </div>
          <label className="monster-part-select" htmlFor="monster-part">
            <span>Monster part</span>
            <select
              id="monster-part"
              onChange={(event) => {
                const part = PART_SECTIONS.find(
                  (item) => item.value === event.currentTarget.value,
                )
                if (part) setActivePart(part.value)
              }}
              value={activePart}
            >
              {PART_SECTIONS.map((section) => (
                <option key={section.value} value={section.value}>
                  {section.label}
                </option>
              ))}
            </select>
          </label>
          {selectedPart && (
            <div className="monster-picker-section">
              <h3>{selectedPart.label}</h3>
              <PartPicker
                onChoose={updatePart}
                part={activePart}
                label={selectedPart.label}
                value={design[activePart]}
              />
            </div>
          )}
          <div className="monster-builder-actions">
            <button
              className="creative-secondary-button"
              disabled={history.length === 0}
              onClick={undoChange}
              type="button"
            >
              ↶ Undo change
            </button>
            <button
              className="creative-secondary-button"
              onClick={randomize}
              type="button"
            >
              ✦ Surprise me
            </button>
            <button
              className="monster-reset-button"
              onClick={() => setShowResetConfirm(true)}
              type="button"
            >
              Start over
            </button>
          </div>
          <p aria-live="polite" className="creative-status-message" role="status">
            {notice || 'There is no right or wrong way to make your monster.'}
          </p>
        </section>

        <section aria-label="Your monster" className="monster-preview-panel">
          <div className="monster-art-frame">
            <MonsterIllustration
              className="monster-illustration"
              design={design}
              svgRef={svgRef}
            />
          </div>
          <div className="monster-preview-actions">
            <button
              className="creative-primary-button"
              onClick={downloadMonster}
              type="button"
            >
              Download monster
            </button>
            <button
              aria-expanded={showPrompts}
              className="creative-secondary-button"
              onClick={() => setShowPrompts(!showPrompts)}
              type="button"
            >
              {showPrompts ? 'Hide reflection prompts' : 'Optional reflection'}
            </button>
          </div>
          {showPrompts && (
            <section aria-label="Optional reflection prompts" className="monster-reflection">
              <p className="creative-game-kicker">Only if you want to</p>
              <ul>
                {REFLECTION_PROMPTS.map((prompt) => (
                  <li key={prompt}>{prompt}</li>
                ))}
              </ul>
              <p>You can think about them, talk about them, or skip them.</p>
            </section>
          )}
          <p className="monster-meaning-note">
            No color or feature has a set meaning. Your monster belongs to your
            imagination. It is not saved or sent unless you download it.
          </p>
        </section>
      </div>

      {showResetConfirm && (
        <div className="creative-dialog-backdrop">
          <section
            aria-labelledby="reset-monster-title"
            aria-modal="true"
            className="creative-confirm-dialog"
            role="alertdialog"
          >
            <p className="creative-game-kicker">Start fresh</p>
            <h2 id="reset-monster-title">Start over with a new monster?</h2>
            <p>You can undo this reset if you change your mind.</p>
            <div className="creative-dialog-actions">
              <button
                className="creative-secondary-button"
                onClick={() => setShowResetConfirm(false)}
                type="button"
              >
                Keep this monster
              </button>
              <button
                className="monster-reset-button"
                onClick={resetMonster}
                type="button"
              >
                Start over
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
