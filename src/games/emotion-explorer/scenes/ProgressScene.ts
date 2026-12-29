import type { GameObjects } from 'phaser'
import { COPING_SKILLS } from '../data/boardZones'
import { REWARD_ORDER } from '../creatures/creatureConfig'
import { emotionExplorerGameState as state } from '../GameState'
import { BaseScene } from './BaseScene'

/** What's been found so far, and a way to start over. */
export class ProgressScene extends BaseScene {
  constructor() { super({ key: 'ProgressScene' }) }

  create(): void {
    this.begin()
    this.backdrop()
    const { W, H, portrait } = this
    this.button(portrait ? 84 : 72, 18, portrait ? 130 : 110, 'Menu', () => this.scene.start('TitleScene'), { size: 15 })
    this.write(W / 2 + (portrait ? 60 : 0), portrait ? 54 : 42, 'What I’ve found', 26, { bold: true })
    const parts = REWARD_ORDER.filter((id) => state.isPartUnlocked(id)).length
    const places = state.activitiesDone
    this.write(W / 2, portrait ? 138 : 92, `${places} ${places === 1 ? 'place' : 'places'} explored, ${parts} of ${REWARD_ORDER.length} creature parts found`, 17, { wrap: W - 60 })

    const cols = portrait ? 1 : 2
    const w = portrait ? W - 60 : 440
    const h = 104
    COPING_SKILLS.forEach((skill, i) => {
      const x = portrait ? 30 : 50 + (i % cols) * 460
      const y = (portrait ? 190 : 128) + Math.floor(i / cols) * (h + (portrait ? 10 : 14))
      const has = state.skills.includes(skill.id)
      this.card(x, y, w, h)
      const badge = this.add.graphics()
      badge.fillStyle(skill.color, has ? 1 : 0.25).fillCircle(x + 46, y + h / 2, 26)
      this.write(x + 46, y + h / 2, has ? '⭐' : '?', 22, { bold: true })
      this.write(x + 88, y + h / 2 - (has && portrait ? 9 : 0), has ? skill.name : 'A skill still to find', 17, { bold: true, origin: [0, has ? 1 : 0.5], align: 'left' })
      if (has) this.write(x + 88, y + h / 2 + (portrait ? -5 : 4), skill.shortDescription, 14, { wrap: w - 106, origin: [0, 0], align: 'left' }).setLineSpacing(0)
    })
    this.startOver(W / 2, H - (portrait ? 92 : 70))
  }

  private startOver(x: number, y: number): void {
    let shown: GameObjects.Container[] = []
    const ask = () => {
      shown.forEach((b) => b.destroy())
      const w = this.portrait ? 262 : 250
      shown = [
        this.button(x - w / 2 - 6, y, w, 'Yes, clear it all', () => { state.reset(); this.scene.start('TitleScene') }, { size: 15 }).box,
        this.button(x + w / 2 + 6, y, w, 'Keep my things', () => this.scene.restart(), { size: 15, primary: true }).box,
      ]
      this.say('Clear everything you’ve found?')
    }
    shown = [this.button(x, y, 220, 'Start over', ask, { size: 15 }).box]
  }
}
