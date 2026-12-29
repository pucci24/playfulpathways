import { useCallback, useEffect, useRef, useState } from 'react'
import SharedSessionBanner from '../../components/SharedSessionBanner'
import useSharedGameState, {
  type SharedParticipantRole,
} from '../../collaboration/useSharedGameState'
import type { TherapeuticGame } from '../../types/game'
import DrawingCanvas, { type DrawingCanvasHandle } from './DrawingCanvas'
import {
  DRAWING_COLORS,
  DRAWING_STICKERS,
  DRAWING_TOOLS,
  type DrawingMark,
  type DrawingTool,
} from './drawingTypes'
import { downloadBlob } from './imageExport'

export default function DrawingStudioPage({
  game,
  sharedSessionId,
  sessionRole,
}: {
  game: TherapeuticGame
  sharedSessionId?: string
  sessionRole?: SharedParticipantRole
}) {
  const shellRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<DrawingCanvasHandle>(null)
  const appliedRemoteRevision = useRef(0)
  const [tool, setTool] = useState<DrawingTool>('pencil')
  const [color, setColor] = useState<string>(DRAWING_COLORS[0])
  const [size, setSize] = useState(10)
  const [sticker, setSticker] = useState(DRAWING_STICKERS[0])
  const [canUndo, setCanUndo] = useState(false)
  const [canRedo, setCanRedo] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showClearConfirm, setShowClearConfirm] = useState(false)
  const [notice, setNotice] = useState('')
  const shared = useSharedGameState<DrawingMark[]>(
    sharedSessionId,
    sessionRole ?? 'therapist',
    [],
  )

  useEffect(() => {
    if (
      sharedSessionId &&
      shared.remoteRevision > appliedRemoteRevision.current
    ) {
      canvasRef.current?.replaceMarks(shared.value)
      appliedRemoteRevision.current = shared.remoteRevision
    }
  }, [shared.remoteRevision, shared.value, sharedSessionId])

  const updateHistory = useCallback((undo: boolean, redo: boolean) => {
    setCanUndo(undo)
    setCanRedo(redo)
  }, [])

  useEffect(() => {
    if (!isFullscreen) return
    const exitOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsFullscreen(false)
    }
    window.addEventListener('keydown', exitOnEscape)
    return () => window.removeEventListener('keydown', exitOnEscape)
  }, [isFullscreen])

  const toggleFullscreen = () => setIsFullscreen((current) => !current)

  const downloadDrawing = async () => {
    const image = await canvasRef.current?.toPng()
    if (!image) {
      setNotice('The drawing could not be exported. Please try again.')
      return
    }
    downloadBlob(image, 'creative-drawing.png')
    setNotice('Your drawing was downloaded as a PNG image.')
  }

  const clearDrawing = () => {
    canvasRef.current?.clear()
    setShowClearConfirm(false)
    setNotice('The canvas is clear. Start again whenever you are ready.')
  }

  return (
    <div
      className={`creative-game-shell drawing-studio-shell${isFullscreen ? ' drawing-studio-fullscreen' : ''}`}
      ref={shellRef}
    >
      <header className="creative-game-header">
        <a className="creative-back-link" href={`#game/${game.id}`}>
          ← Back to game details
        </a>
        <div className="creative-title-row">
          <div>
            <p className="creative-game-kicker">Creative and Art-Based Games</p>
            <h1>Creative Drawing Studio</h1>
          </div>
          <button
            aria-pressed={isFullscreen}
            className="creative-secondary-button"
            onClick={toggleFullscreen}
            type="button"
          >
            {isFullscreen ? 'Exit full screen' : 'Full screen'}
          </button>
        </div>
        <p className="creative-game-intro">
          Pick a tool, explore a color, or just make a mark. There is no right
          way to begin.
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

      <div className="drawing-studio-layout">
        <section aria-label="Drawing controls" className="drawing-tool-panel">
          <div className="creative-panel-heading">
            <span>01</span>
            <div>
              <h2>Choose a tool</h2>
              <p>Try one or switch whenever you like.</p>
            </div>
          </div>
          <div aria-label="Drawing tools" className="drawing-tool-grid" role="toolbar">
            {DRAWING_TOOLS.map((drawingTool) => (
              <button
                aria-pressed={tool === drawingTool.value}
                className={`drawing-tool-button${tool === drawingTool.value ? ' drawing-tool-active' : ''}`}
                key={drawingTool.value}
                onClick={() => setTool(drawingTool.value)}
                title={drawingTool.label}
                type="button"
              >
                <span aria-hidden="true">{drawingTool.icon}</span>
                {drawingTool.label}
              </button>
            ))}
          </div>

          <div className="creative-control-section">
            <div className="creative-control-heading">
              <h2>Color</h2>
              <label className="custom-color-control">
                <span>Custom</span>
                <input
                  aria-label="Choose a custom drawing color"
                  onChange={(event) => setColor(event.currentTarget.value)}
                  type="color"
                  value={color}
                />
              </label>
            </div>
            <div aria-label="Color palette" className="drawing-color-palette">
              {DRAWING_COLORS.map((swatch) => (
                <button
                  aria-label={`Use ${swatch} drawing color`}
                  aria-pressed={color.toLowerCase() === swatch.toLowerCase()}
                  className={`drawing-color-swatch${color.toLowerCase() === swatch.toLowerCase() ? ' drawing-color-selected' : ''}`}
                  key={swatch}
                  onClick={() => setColor(swatch)}
                  style={{ backgroundColor: swatch }}
                  type="button"
                />
              ))}
            </div>
          </div>

          <label className="drawing-size-control" htmlFor="drawing-size">
            <span>
              <strong>Thickness</strong>
              <output htmlFor="drawing-size">{size}px</output>
            </span>
            <input
              id="drawing-size"
              max={36}
              min={2}
              onChange={(event) => setSize(Number(event.currentTarget.value))}
              type="range"
              value={size}
            />
          </label>

          {tool === 'sticker' && (
            <div className="creative-control-section">
              <h2 className="drawing-sticker-heading">Pick a sticker</h2>
              <div aria-label="Sticker choices" className="drawing-sticker-list">
                {DRAWING_STICKERS.map((item) => (
                  <button
                    aria-label={`Use ${item} sticker`}
                    aria-pressed={sticker === item}
                    className={sticker === item ? 'drawing-sticker-active' : ''}
                    key={item}
                    onClick={() => setSticker(item)}
                    type="button"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="drawing-history-controls">
            <button
              className="creative-secondary-button"
              disabled={!canUndo}
              onClick={() => canvasRef.current?.undo()}
              type="button"
            >
              ↶ Undo
            </button>
            <button
              className="creative-secondary-button"
              disabled={!canRedo}
              onClick={() => canvasRef.current?.redo()}
              type="button"
            >
              ↷ Redo
            </button>
          </div>
          <div className="drawing-save-controls">
            <button
              className="creative-primary-button"
              disabled={!canUndo}
              onClick={downloadDrawing}
              type="button"
            >
              Download PNG
            </button>
            <button
              className="drawing-clear-button"
              disabled={!canUndo}
              onClick={() => setShowClearConfirm(true)}
              type="button"
            >
              Clear canvas
            </button>
          </div>
        </section>

        <section aria-label="Your drawing" className="drawing-canvas-panel">
          <div className="drawing-canvas-heading">
            <div>
              <span className="creative-step-label">Your canvas</span>
              <p>Use a mouse, touch, or stylus to draw.</p>
            </div>
            <span aria-hidden="true" className="drawing-canvas-sparkle">
              ✦
            </span>
          </div>
          <div className="drawing-canvas-frame">
            <DrawingCanvas
              color={color}
              onHistoryChange={updateHistory}
              onMarksChange={shared.setValue}
              ref={canvasRef}
              size={size}
              sticker={sticker}
              tool={tool}
            />
          </div>
          <p aria-live="polite" className="creative-status-message" role="status">
            {notice || 'Your drawing stays on this screen until you download it.'}
          </p>
        </section>
      </div>

      {showClearConfirm && (
        <div className="creative-dialog-backdrop">
          <section
            aria-labelledby="clear-drawing-title"
            aria-modal="true"
            className="creative-confirm-dialog"
            role="alertdialog"
          >
            <p className="creative-game-kicker">A fresh start</p>
            <h2 id="clear-drawing-title">Clear this canvas?</h2>
            <p>Your current drawing will be removed from the canvas.</p>
            <div className="creative-dialog-actions">
              <button
                className="creative-secondary-button"
                onClick={() => setShowClearConfirm(false)}
                type="button"
              >
                Keep drawing
              </button>
              <button
                className="drawing-clear-button"
                onClick={clearDrawing}
                type="button"
              >
                Clear canvas
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
