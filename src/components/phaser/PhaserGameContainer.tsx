import { useEffect, useRef, useCallback } from 'react'
import type Phaser from 'phaser'
import { Game, AUTO } from 'phaser'
import type { GameMode } from '../../games/emotion-explorer/types'
import './phaser.css'

export interface PhaserGameContainerProps {
  /** Phaser Scene class (or classes) to run inside this container */
  scene: Phaser.Types.Scenes.SceneType | Phaser.Types.Scenes.SceneType[]
  /** Width of the Phaser canvas (game pixels or CSS string) */
  width?: number | string
  /** Height of the Phaser canvas (game pixels or CSS string) */
  height?: number | string
  /** Optional Phaser GameConfig overrides (parent/width/height/scene are set automatically) */
  gameConfig?: Omit<
    Phaser.Types.Core.GameConfig,
    'parent' | 'width' | 'height' | 'scene'
  >
  /** Optional CSS class added to the container wrapper */
  className?: string
  /** Optional callback fired when the container or window is resized */
  onResize?: (width: number, height: number) => void
  /**
   * Game mode for Emotion Explorer. Controls presentation and behavior only;
   * not authorization. Defaults to 'independent' to preserve existing behavior.
   */
  mode?: GameMode
}

/**
 * Reusable React container that mounts a Phaser Game into a DOM element.
 *
 * Phaser is fully isolated here: the Game instance is created on mount,
 * rendered into the container's ref element, resized when the container
 * or viewport changes, and destroyed on unmount. No Phaser logic leaks
 * into the surrounding website components.
 *
 * The container supports multiple independent games by accepting any
 * Phaser scene type. Each game owns its own scene stack and state.
 */
export default function PhaserGameContainer({
  scene,
  width = '100%',
  height = '100%',
  gameConfig,
  className,
  onResize,
  mode = 'independent',
}: PhaserGameContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const gameRef = useRef<Phaser.Game | null>(null)
  const resizeObserverRef = useRef<ResizeObserver | null>(null)

  const handleResize = useCallback(
    (entry: ResizeObserverEntry) => {
      const { width, height } = entry.contentRect
      const game = gameRef.current
      if (game) {
        game.scale.resize(width, height)
      }
      onResize?.(width, height)
    },
    [onResize],
  )

  useEffect(() => {
    const parent = containerRef.current
    if (!parent) return

    const game = new Game({
      parent,
      width,
      height,
      type: AUTO,
      backgroundColor: 0x2d6a4f,
      scene,
      ...gameConfig,
    })

    gameRef.current = game

    // Expose the mode to Phaser scenes via the game instance. Scenes can read
    // it with: (this.game as { mode?: GameMode }).mode ?? 'independent'
    ;(game as { mode?: GameMode }).mode = mode

    // Observe the container element for dimension changes (rotation, layout shifts)
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        handleResize(entry)
      }
    })
    resizeObserverRef.current = resizeObserver
    resizeObserver.observe(parent)

    // Fallback: listen to window resize and measure the container directly
    const onWindowResize = () => {
      const game = gameRef.current
      if (game && parent) {
        const rect = parent.getBoundingClientRect()
        game.scale.resize(rect.width, rect.height)
      }
    }
    window.addEventListener('resize', onWindowResize)

    return () => {
      resizeObserver.disconnect()
      window.removeEventListener('resize', onWindowResize)
      game.destroy(true)
      gameRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className={`phaser-game-container ${className || ''}`.trim()} ref={containerRef} />
  )
}
