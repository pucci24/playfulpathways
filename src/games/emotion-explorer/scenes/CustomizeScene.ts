import type { GameObjects } from 'phaser'
import { BODY_COLORS, getPartsByCategory } from '../creatures/creatureConfig'
import { CreatureEntity } from '../creatures/CreatureEntity'
import { emotionExplorerGameState as state } from '../GameState'
import type { CreaturePartCategory } from '../types'
import { BaseScene, COLORS } from './BaseScene'

const TABS: { id: CreaturePartCategory; name: string }[] = [
  { id: 'body', name: 'Body' }, { id: 'belly', name: 'Belly' }, { id: 'eyes', name: 'Eyes' },
  { id: 'mouth', name: 'Mouth' }, { id: 'ears', name: 'Ears' }, { id: 'accessory', name: 'Extras' },
]

/** Dress up the creature. Changes save as they're made. */
export class CustomizeScene extends BaseScene {
  private pet!: CreatureEntity
  private parts: GameObjects.Container[] = []

  constructor() { super({ key: 'CustomizeScene' }) }

  create(): void {
    this.begin()
    this.backdrop()
    this.parts = []
    const { W, portrait } = this
    this.button(portrait ? 84 : 72, 18, portrait ? 130 : 110, 'Menu', () => this.scene.start('TitleScene'), { size: 15 })
    this.write(W / 2, portrait ? 54 : 42, 'My creature', 26, { bold: true })
    this.pet = new CreatureEntity(this, portrait ? W / 2 : 210, portrait ? 230 : 300, state.getCreatureConfig(), portrait ? 1.35 : 1.7)

    // Color
    const dot = portrait ? 27 : 20
    const gap = dot * 2 + 14
    const startX = (portrait ? W / 2 : 210) - ((BODY_COLORS.length - 1) * gap) / 2
    const dotY = portrait ? 392 : 490
    const ring = this.add.graphics()
    const mark = () => {
      const i = BODY_COLORS.indexOf(state.getCreatureConfig().bodyColor)
      ring.clear()
      if (i >= 0) ring.lineStyle(4, COLORS.forest).strokeCircle(startX + i * gap, dotY, dot + 5)
    }
    BODY_COLORS.forEach((color, i) => {
      const press = () => {
        state.setCreatureConfig({ ...state.getCreatureConfig(), bodyColor: color })
        this.pet.applyConfig(state.getCreatureConfig())
        mark()
      }
      const circle = this.add.circle(0, 0, dot, parseInt(color.slice(1), 16)).setInteractive({ useHandCursor: true }).on('pointerup', press)
      this.focusable(this.add.container(startX + i * gap, dotY, [circle]), dot * 2, dot * 2, press)
    })
    mark()
    this.drawParts()
  }

  private drawParts(): void {
    this.parts.forEach((p) => p.destroy())
    this.parts = []
    const { W, portrait } = this
    const left = portrait ? 20 : 410
    const width = W - left - 20
    const names = portrait ? 110 : 90
    const w = (width - names - 14) / 2
    let y = portrait ? 446 : 92
    TABS.forEach((tab) => {
      const label = this.write(left, y + (portrait ? 36 : 23), tab.name, 16, { bold: true, origin: [0, 0.5] })
      this.parts.push(this.add.container(0, 0, [label]))
      getPartsByCategory(tab.id).forEach((part, i) => {
        const open = state.isPartUnlocked(part.id)
        const config = state.getCreatureConfig()
        const b = this.button(left + names + w / 2 + i * (w + 12), y, w, open ? part.label : '🔒 Explore to find', () => {
          const next = state.getCreatureConfig()
          next.parts[tab.id] = part.id
          state.setCreatureConfig(next)
          this.pet.applyConfig(next)
          this.drawParts()
          this.say(`${part.label} on`)
        }, { size: portrait ? 14 : 15, picked: config.parts[tab.id] === part.id, disabled: !open })
        this.parts.push(b.box)
      })
      y += portrait ? 82 : 78
    })
  }
}
