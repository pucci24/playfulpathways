import { CreatureEntity } from '../creatures/CreatureEntity'
import { emotionExplorerGameState as state } from '../GameState'
import { BaseScene } from './BaseScene'

export class TitleScene extends BaseScene {
  constructor() { super({ key: 'TitleScene' }) }

  create(): void {
    this.begin()
    this.backdrop()
    const { W, H, portrait } = this
    const cx = W / 2
    this.write(cx, H * 0.13, 'Emotion Explorer', 40, { bold: true, wrap: W - 40 })
    this.write(cx, H * (portrait ? 0.21 : 0.22), 'A gentle walk through every kind of feeling', 18, { wrap: W - 80 })
    const pet = new CreatureEntity(this, cx, H * 0.45, state.getCreatureConfig(), portrait ? 1.7 : 1.25)
    if (!this.calm) this.tweens.add({ targets: pet, y: pet.y - 8, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })

    const go = (scene: string) => () => this.scene.start(scene)
    const top = H * (portrait ? 0.64 : 0.67)
    const start = this.button(cx, top, portrait ? 440 : 300, state.hasStarted ? 'Keep exploring' : 'Start exploring', go('BoardScene'), { primary: true, size: 20 })
    if (portrait) {
      const next = this.button(cx, top + start.height + 18, 440, 'My creature', go('CustomizeScene'))
      this.button(cx, top + start.height + next.height + 36, 440, 'What I’ve found', go('ProgressScene'))
    } else {
      this.button(cx - 115, top + start.height + 16, 214, 'My creature', go('CustomizeScene'))
      this.button(cx + 115, top + start.height + 16, 214, 'What I’ve found', go('ProgressScene'))
    }
    this.say('Emotion Explorer. Use the arrow keys to choose, then press Enter.')
  }
}
