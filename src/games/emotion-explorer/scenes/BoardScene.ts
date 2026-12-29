import { GameObjects, Math as PhaserMath } from 'phaser'
import { CreatureEntity } from '../creatures/CreatureEntity'
import { BOARD_PATH } from '../data/boardZones'
import { emotionExplorerGameState as state } from '../GameState'
import type { BoardSpace } from '../types'
import { BaseScene, COLORS, type GameButton } from './BaseScene'

const ICONS = { scenario: '💬', 'body-map': '💗', skill: '⭐', none: '' } as const
const LAST = BOARD_PATH.length - 1

/** Pips for each face, on a 3 by 3 grid. The die only goes to three. */
const PIPS: Record<number, [number, number][]> = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]] }

export class BoardScene extends BaseScene {
  private spots: { x: number; y: number; r: number; art: GameObjects.Graphics }[] = []
  private pet!: CreatureEntity
  private die!: GameObjects.Graphics
  private status!: GameObjects.Text
  private action!: GameButton
  private busy = false

  constructor() { super({ key: 'BoardScene' }) }

  create(): void {
    this.begin()
    this.backdrop()
    this.busy = false
    const { W, H, portrait } = this
    this.button(portrait ? 84 : 72, 18, portrait ? 130 : 110, 'Menu', () => this.scene.start('TitleScene'), { size: 15 })
    this.write(W / 2, portrait ? 54 : 42, 'The Feelings Path', portrait ? 22 : 26, { bold: true })

    this.drawPath()
    const here = this.spots[state.position]
    this.pet = new CreatureEntity(this, here.x, here.y - 24, state.getCreatureConfig(), 0.46).setDepth(10)

    this.card(20, H - (portrait ? 236 : 118), W - 40, portrait ? 216 : 98)
    this.status = this.write(44, H - (portrait ? 218 : 69), '', 17, { wrap: portrait ? W - 96 : W - 400, align: 'left', origin: portrait ? [0, 0] : [0, 0.5] })
    this.die = this.add.graphics()
    this.drawDie(1)
    this.refresh()
  }

  /** The path winds back and forth, so no two spaces ever overlap. */
  private drawPath(): void {
    const { W, H, portrait } = this
    const cols = portrait ? 5 : 8
    const rows = Math.ceil(BOARD_PATH.length / cols)
    const left = portrait ? 66 : 84
    const top = portrait ? 178 : 128
    const stepX = (W - left * 2) / (cols - 1)
    const stepY = (H - top - (portrait ? 338 : 215)) / (rows - 1)
    const points = BOARD_PATH.map((space, i) => {
      const row = Math.floor(i / cols)
      const col = row % 2 ? cols - 1 - (i % cols) : i % cols
      const big = space.activityType !== 'none' || i === 0 || i === LAST
      return { x: left + col * stepX, y: top + (rows - 1 - row) * stepY, r: big ? 33 : 19 }
    })
    const trail = this.add.graphics()
    for (const [width, color] of [[34, 0xc7dcc4], [24, 0xf7efdc]]) {
      trail.lineStyle(width, color).beginPath().moveTo(points[0].x, points[0].y)
      points.slice(1).forEach((p) => trail.lineTo(p.x, p.y))
      trail.strokePath()
      trail.fillStyle(color)
      points.forEach((p) => trail.fillCircle(p.x, p.y, width / 2))
    }
    this.spots = points.map((p, i) => {
      const space = BOARD_PATH[i]
      const art = this.add.graphics()
      const zone = this.add.zone(p.x, p.y, Math.max(p.r * 2, 48), Math.max(p.r * 2, 48)).setInteractive({ useHandCursor: true })
      zone.on('pointerup', () => { if (!this.busy) this.tell(`${space.label}. ${space.description}`) })
      if (ICONS[space.activityType]) this.write(p.x, p.y, ICONS[space.activityType], portrait ? 17 : 24).setDepth(2)
      if (p.r > 30) this.write(p.x, p.y + p.r + 6, space.label, 14, { bold: true, wrap: portrait ? 118 : 116, origin: [0.5, 0] }).setLineSpacing(0)
      return { ...p, art }
    })
    BOARD_PATH.forEach((_, i) => this.paintSpot(i))
  }

  private paintSpot(i: number): void {
    const space = BOARD_PATH[i]
    const { x, y, r, art } = this.spots[i]
    const seen = state.isSpaceVisited(space.id)
    art.clear().fillStyle(space.color, seen ? 1 : 0.42).fillCircle(x, y, r)
    art.lineStyle(3, seen ? COLORS.forest : 0xffffff, seen ? 0.65 : 0.9).strokeCircle(x, y, r)
    if (state.isSpaceDone(space.id)) {
      art.fillStyle(COLORS.forest).fillCircle(x + r * 0.75, y - r * 0.75, 11)
      art.lineStyle(3, 0xffffff).beginPath().moveTo(x + r * 0.75 - 5, y - r * 0.75).lineTo(x + r * 0.75 - 1, y - r * 0.75 + 4).lineTo(x + r * 0.75 + 5, y - r * 0.75 - 4).strokePath()
    }
  }

  private drawDie(face: number): void {
    const x = this.portrait ? 74 : this.W - 320
    const y = this.H - (this.portrait ? 74 : 69)
    this.die.clear().fillStyle(0xffffff).fillRoundedRect(x - 28, y - 28, 56, 56, 12)
    this.die.lineStyle(2.5, COLORS.line).strokeRoundedRect(x - 28, y - 28, 56, 56, 12)
    this.die.fillStyle(COLORS.forest)
    PIPS[face].forEach(([px, py]) => this.die.fillCircle(x + px * 14, y + py * 14, 5.5))
  }

  private tell(text: string): void {
    this.status.setText(text)
    this.say(text)
  }

  /** Shows what can happen from the current space. */
  private refresh(): void {
    const at = state.position
    const space = BOARD_PATH[at]
    const waiting = space.activityType !== 'none' && !state.isSpaceDone(space.id)
    if (at === LAST) this.offer('Walk the path again', () => { state.walkAgain(); this.scene.restart() }, 'You made it home! Everything you found is yours to keep. Walk again to meet new cards.')
    else if (waiting) this.offer('Explore here', () => this.explore(space), `${space.label}. ${space.description}`)
    else this.offer('Roll', () => this.roll(), at === 0 ? `Welcome to the ${space.label}. Roll to take your first steps.` : `You’re at ${space.label}. Roll when you’re ready.`)
  }

  private offer(label: string, run: () => void, message: string): void {
    const { W, H, portrait } = this
    this.action?.box.destroy()
    this.action = this.button(portrait ? W / 2 + 40 : W - 158, H - (portrait ? 110 : 92), portrait ? W - 210 : 226, label, () => { if (!this.busy) run() }, { primary: true })
    this.tell(message)
  }

  private roll(): void {
    this.busy = true
    const steps = PhaserMath.Between(1, 3)
    let turns = this.calm ? 0 : 7
    const tick = () => {
      this.drawDie(turns ? PhaserMath.Between(1, 3) : steps)
      if (turns--) this.time.delayedCall(80, tick)
      else {
        this.tell(steps === 1 ? 'One step.' : steps === 2 ? 'Two steps.' : 'Three steps.')
        this.walk(steps)
      }
    }
    tick()
  }

  /** Walks one space at a time, and always stops where there's something new to explore. */
  private walk(left: number): void {
    const next = state.position + 1
    if (left === 0 || next > LAST) { this.arrive(); return }
    const space = BOARD_PATH[next]
    const spot = this.spots[next]
    this.tweens.add({
      targets: this.pet, x: spot.x, y: spot.y - 24, duration: this.calm ? 1 : 380, ease: 'Sine.easeInOut',
      onComplete: () => {
        state.moveToSpace(space.id, next)
        this.paintSpot(next)
        if (space.activityType !== 'none' && !state.isSpaceDone(space.id)) this.arrive()
        else this.walk(left - 1)
      },
    })
  }

  private arrive(): void {
    this.busy = false
    this.pet.setEmotion(BOARD_PATH[state.position].zoneType)
    this.refresh()
  }

  private explore(space: BoardSpace): void {
    this.scene.start('ActivityScene', { spaceId: space.id })
  }
}

