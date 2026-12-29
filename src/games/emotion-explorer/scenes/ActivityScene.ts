import type { GameObjects } from 'phaser'
import { CreatureEntity } from '../creatures/CreatureEntity'
import { getPartById, REWARD_ORDER } from '../creatures/creatureConfig'
import { BOARD_PATH, COPING_SKILLS, SCENARIO_CARDS } from '../data/boardZones'
import { emotionExplorerGameState as state } from '../GameState'
import type { BoardSpace, EmotionType } from '../types'
import { BaseScene, COLORS, type GameButton } from './BaseScene'

interface Step {
  ask: string
  options: string[]
}

const BODY_SPOTS: { name: string; x: number; y: number }[] = [
  { name: 'head', x: 0, y: -112 }, { name: 'throat', x: 0, y: -72 }, { name: 'chest', x: 0, y: -34 },
  { name: 'tummy', x: 0, y: 14 }, { name: 'hands', x: 74, y: 24 }, { name: 'legs', x: -20, y: 98 },
]
const BODY_FEELINGS: { word: string; emotion: EmotionType }[] = [
  { word: 'scared', emotion: 'scared' }, { word: 'excited', emotion: 'excited' }, { word: 'angry', emotion: 'angry' },
]
const STOP_STEPS = ['S. Stop. Pause before you do anything.', 'T. Take a step back, and a breath.', 'O. Observe. What’s going on?', 'P. Proceed. Choose what to do next.']
const SENSES = ['5 things I can see', '4 things I can feel', '3 things I can hear', '2 things I can smell', '1 thing I can taste']
/** Ways to practice each remaining skill. */
const PRACTICE: Record<string, { ask: string; options: string[] }> = {
  'self-soothing': { ask: 'Which would feel nice to you?', options: ['Something soft', 'A quiet song', 'A warm drink', 'A favorite smell', 'A big hug'] },
  'opposite-action': { ask: 'Pick one to try with your face and body.', options: ['Want to hide? Look up and wave', 'Want to yell? Whisper', 'Want to quit? Try one more time', 'Want to stomp? Walk slowly'] },
  'ask-for-help': { ask: 'Which words could you say?', options: ['“Can you help me?”', '“I’m having a hard time.”', '“Can you stay with me?”', '“I don’t know what I need yet.”'] },
}

/** One stop on the path: a situation to think about, a body map, or a skill to try. */
export class ActivityScene extends BaseScene {
  private space!: BoardSpace
  private activityId = ''
  private body: GameObjects.GameObject[] = []
  private pet!: CreatureEntity
  private area = { x: 0, y: 0, w: 0, h: 0 }

  constructor() { super({ key: 'ActivityScene' }) }

  init(data: { spaceId: string }): void {
    this.space = BOARD_PATH.find((s) => s.id === data.spaceId) ?? BOARD_PATH[0]
    this.body = []
  }

  create(): void {
    this.begin()
    this.backdrop()
    const { W, H, portrait } = this
    this.button(portrait ? 100 : 82, 16, portrait ? 160 : 130, 'Not now', () => this.scene.start('BoardScene'), { size: 15 })
    this.write(W / 2 + (portrait ? 80 : 0), portrait ? 52 : 40, this.space.label, portrait ? 20 : 24, { bold: true })
    this.area = { x: portrait ? 20 : 190, y: portrait ? 200 : 82, w: portrait ? W - 40 : W - 220, h: H - (portrait ? 220 : 104) }
    this.card(this.area.x, this.area.y, this.area.w, this.area.h)
    this.pet = new CreatureEntity(this, portrait ? W / 2 : 96, portrait ? 142 : H * 0.55, state.getCreatureConfig(), portrait ? 0.62 : 1)
    this.pet.setEmotion(this.space.zoneType)

    // Each walk brings different cards, so nothing repeats until they've all been seen.
    const nth = BOARD_PATH.filter((s) => s.activityType === this.space.activityType).findIndex((s) => s.id === this.space.id)
    const perWalk = BOARD_PATH.filter((s) => s.activityType === this.space.activityType).length
    const pick = state.laps * perWalk + nth
    if (this.space.activityType === 'scenario') this.playScenario(pick % SCENARIO_CARDS.length)
    else if (this.space.activityType === 'body-map') this.playBodyMap(pick % BODY_FEELINGS.length)
    else this.playSkill(pick % COPING_SKILLS.length)
  }

  private clearBody(): void {
    this.tweens.killAll()
    this.body.forEach((item) => item.destroy())
    this.body = []
  }

  private put<T extends GameObjects.GameObject>(item: T): T {
    this.body.push(item)
    return item
  }

  private get mid(): number { return this.area.x + this.area.w / 2 }
  private get inner(): number { return this.area.w - (this.portrait ? 44 : 70) }

  /** Title and text at the top of the card. Returns where the next thing can start. */
  private heading(title: string, text: string): number {
    const t = this.put(this.write(this.mid, this.area.y + 24, title, portraitSize(this.portrait, 23), { bold: true, wrap: this.inner, origin: [0.5, 0] }))
    const p = this.put(this.write(this.mid, t.y + t.height + 10, text, 17, { wrap: this.inner, origin: [0.5, 0] }))
    this.say(`${title}. ${text}`)
    return p.y + p.height + (this.portrait ? 24 : 20)
  }

  private next(label: string, run: () => void): GameButton {
    const w = this.portrait ? 380 : 260
    const b = this.button(this.mid, this.area.y + this.area.h - (this.portrait ? 96 : 66), w, label, run, { primary: true })
    this.put(b.box)
    return b
  }

  /** Option buttons in columns. Any number can be picked, and there's no wrong one. */
  private options(y: number, labels: string[], onChange: (picked: Set<string>) => void): number {
    const cols = this.portrait ? 1 : 2
    const gap = 12
    const w = (this.inner - gap * (cols - 1)) / cols
    const picked = new Set<string>()
    let rowTop = y
    let rowHeight = 0
    labels.forEach((label, i) => {
      const col = i % cols
      const alone = cols === 2 && i === labels.length - 1 && col === 0
      if (col === 0 && i) { rowTop += rowHeight + gap; rowHeight = 0 }
      const x = alone ? this.mid : this.mid - this.inner / 2 + w / 2 + col * (w + gap)
      const text = label[0].toUpperCase() + label.slice(1)
      const b: GameButton = this.button(x, rowTop, w, text, () => {
        if (picked.has(label)) picked.delete(label)
        else picked.add(label)
        b.setPicked(picked.has(label))
        onChange(picked)
      }, { size: 16 })
      this.put(b.box)
      rowHeight = Math.max(rowHeight, b.height)
    })
    return rowTop + rowHeight
  }

  // ── A situation to think about ──
  private playScenario(index: number): void {
    const card = SCENARIO_CARDS[index]
    this.activityId = card.id
    const steps: Step[] = [
      { ask: 'How might you feel? Pick as many as you like.', options: card.emotionOptions },
      { ask: 'Where might you notice it in your body?', options: card.bodySensationOptions },
      { ask: 'What might you need?', options: card.needsOptions },
      { ask: 'What could you do?', options: card.responseOptions },
    ]
    const show = (i: number) => {
      this.clearBody()
      const y = this.heading(card.title, `${card.situation}\n\n${steps[i].ask}`)
      let ready: GameButton | null = null
      this.options(y, steps[i].options, (picked) => {
        if (picked.size && !ready) ready = this.next(i === 3 ? 'Finish' : 'Next', () => (i === 3 ? this.finish('Feelings can come in twos and threes, and there’s more than one good way through.') : show(i + 1)))
        if (!picked.size && ready) { ready.box.destroy(); ready = null }
      })
    }
    show(0)
  }

  // ── Where a feeling shows up in the body ──
  private playBodyMap(index: number): void {
    const { word, emotion } = BODY_FEELINGS[index]
    this.activityId = `body-map-${word}`
    this.pet.setEmotion(emotion)
    const y = this.heading(`Where do you feel ${word}?`, 'Everybody’s different. Tap every place you might notice it.')
    const s = this.portrait ? 1.5 : 1
    const cy = y + 146 * s
    const g = this.put(this.add.graphics({ x: this.mid, y: cy }).setScale(s))
    g.fillStyle(0xdfeade).lineStyle(3, 0x8fb09a)
    g.fillRoundedRect(-86, -54, 172, 24, 12).fillRoundedRect(-86, -54, 24, 92, 12).fillRoundedRect(62, -54, 24, 92, 12)
    g.fillRoundedRect(-38, -56, 76, 108, 24).fillRoundedRect(-36, 34, 32, 106, 16).fillRoundedRect(4, 34, 32, 106, 16)
    g.fillRect(-10, -80, 20, 30).fillCircle(0, -110, 34)
    const picked = new Set<string>()
    const list = this.put(this.write(this.mid, cy + 156 * s, ' ', 16, { bold: true, wrap: this.inner, origin: [0.5, 0] }))
    let ready: GameButton | null = null
    BODY_SPOTS.forEach((spot) => {
      const dot = this.add.graphics()
      const paint = () => {
        dot.clear().fillStyle(0xe0637f, picked.has(spot.name) ? 0.8 : 0.16).fillCircle(0, 0, 17 * s)
        dot.lineStyle(2, 0xc04a66, picked.has(spot.name) ? 1 : 0.5).strokeCircle(0, 0, 17 * s)
      }
      paint()
      const press = () => {
        if (picked.has(spot.name)) picked.delete(spot.name)
        else picked.add(spot.name)
        paint()
        list.setText([...picked].join(', ') || ' ')
        this.say([...picked].join(', '))
        if (picked.size && !ready) ready = this.next('Finish', () => this.finish('Your body gives you clues. Noticing them early makes big feelings easier to handle.'))
        if (!picked.size && ready) { ready.box.destroy(); ready = null }
      }
      const zone = this.add.zone(0, 0, 36 * s, 36 * s).setInteractive({ useHandCursor: true }).on('pointerup', press)
      const box = this.put(this.add.container(this.mid + spot.x * s, cy + spot.y * s, [dot, zone]))
      this.focusable(box, 36 * s, 36 * s, press)
    })
  }

  // ── A coping skill to try ──
  private playSkill(index: number): void {
    const skill = COPING_SKILLS[index]
    this.activityId = `skill-${skill.id}`
    const done = () => {
      state.collectSkill(skill.id)
      this.finish(`${skill.name} is yours now. You can use it any time.`)
    }
    const y = this.heading(skill.name, skill.description)
    if (skill.category === 'breathing') { this.breathe(y, done); return }
    if (skill.category === 'stop' || skill.category === 'grounding') {
      this.checklist(y, skill.category === 'stop' ? STOP_STEPS : SENSES, done)
      return
    }
    const { ask, options } = PRACTICE[skill.id]
    const q = this.put(this.write(this.mid, y, ask, 17, { bold: true, wrap: this.inner, origin: [0.5, 0] }))
    let shown = false
    this.options(q.y + q.height + 14, options, (picked) => {
      if (picked.size && !shown) { shown = true; this.next('Collect this skill', done) }
    })
  }

  private checklist(y: number, items: string[], done: () => void): void {
    const ticked = new Set<number>()
    let top = y
    items.forEach((item, i) => {
      const b: GameButton = this.button(this.mid, top, Math.min(this.inner, 560), item, () => {
        if (ticked.has(i)) return
        ticked.add(i)
        b.setPicked(true)
        if (ticked.size === items.length) this.next('Collect this skill', done)
      }, { size: 16 })
      this.put(b.box)
      top += b.height + 10
    })
  }

  /** Four slow breaths, in time with a circle. */
  private breathe(y: number, done: () => void): void {
    const s = this.portrait ? 1.5 : 1
    const cy = y + 118 * s
    const ring = this.put(this.add.circle(this.mid, cy, 105 * s, COLORS.soft))
    ring.setStrokeStyle(2, COLORS.line)
    const ball = this.put(this.add.circle(this.mid, cy, 105 * s, 0x8fd3a8).setScale(0.4))
    const word = this.put(this.write(this.mid, cy, 'Ready?', 19, { bold: true }))
    let n = 0
    const breath = () => {
      if (n === 4) { word.setText('Lovely'); this.next('Collect this skill', done); return }
      n += 1
      word.setText('Breathe in')
      this.say('Breathe in')
      this.tweens.add({
        targets: ball, scale: 1, duration: 4000, ease: 'Sine.easeInOut',
        onComplete: () => {
          word.setText('Breathe out')
          this.say('Breathe out')
          this.tweens.add({ targets: ball, scale: 0.4, duration: 5000, ease: 'Sine.easeInOut', onComplete: breath })
        },
      })
    }
    this.time.delayedCall(1200, breath)
    const skip = this.button(this.area.x + this.area.w - (this.portrait ? 100 : 84), this.area.y + this.area.h - (this.portrait ? 96 : 62), this.portrait ? 150 : 120, 'Skip', () => { n = 4; this.tweens.killAll(); skip.box.destroy(); breath() }, { size: 14 })
    this.put(skip.box)
  }

  private finish(message: string): void {
    const earned = state.finishSpace(this.space.id, this.activityId, this.space.zoneType, REWARD_ORDER)
    this.clearBody()
    this.pet.setEmotion('happy')
    const part = earned && getPartById(earned)
    const y = this.heading('Nice exploring!', message)
    if (part) this.put(this.write(this.mid, y + 26, `🎁 New for your creature: ${part.label}`, 19, { bold: true, wrap: this.inner, origin: [0.5, 0] }))
    this.next('Back to the path', () => this.scene.start('BoardScene'))
  }
}

const portraitSize = (portrait: boolean, size: number) => (portrait ? size * 0.9 : size)
