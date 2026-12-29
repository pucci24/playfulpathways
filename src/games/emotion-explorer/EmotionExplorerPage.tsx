import { useEffect, useRef, useState } from 'react'
import { AUTO, Game, Scale } from 'phaser'
import { ActivityScene } from './scenes/ActivityScene'
import { LANDSCAPE, PORTRAIT, SHARPNESS } from './scenes/BaseScene'
import { BoardScene } from './scenes/BoardScene'
import { CustomizeScene } from './scenes/CustomizeScene'
import { ProgressScene } from './scenes/ProgressScene'
import { TitleScene } from './scenes/TitleScene'
import './emotion-explorer.css'

const PHONE = '(max-width: 640px)'

export default function EmotionExplorerPage() {
  const holder = useRef<HTMLDivElement>(null)
  const [phone, setPhone] = useState(() => window.matchMedia(PHONE).matches)

  useEffect(() => {
    const query = window.matchMedia(PHONE)
    const update = () => setPhone(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!holder.current) return
    const size = phone ? PORTRAIT : LANDSCAPE
    const game = new Game({
      type: AUTO,
      parent: holder.current,
      transparent: true, // Phaser reuses this canvas for text later; a solid one shows as a black box
      banner: false,
      audio: { noAudio: true },
      scale: { mode: Scale.FIT, autoCenter: Scale.CENTER_BOTH, width: size.width * SHARPNESS, height: size.height * SHARPNESS },
      scene: [TitleScene, BoardScene, ActivityScene, CustomizeScene, ProgressScene],
    })
    game.canvas?.setAttribute('role', 'application')
    if (import.meta.env.DEV) Object.assign(window, { explorer: game }) // for tests and the console
    return () => game.destroy(true)
  }, [phone])

  return (
    <section className="explorer-page page-container">
      <div className="explorer-top">
        <a className="back-link" href="#game/emotion-explorer">← About this game</a>
        <span>Progress is saved in this browser.</span>
      </div>
      <div className="explorer-frame">
        <div
          aria-label="Emotion Explorer game. Use the arrow keys to choose and Enter to select."
          className={`explorer-game${phone ? ' is-phone' : ''}`}
          ref={holder}
        />
        <p aria-live="polite" className="visually-hidden" data-game-live />
      </div>
    </section>
  )
}
