import { GameObjects, Scene } from 'phaser'

/** Drawing is done in these units, then scaled to fit. Portrait is for phones. */
export const LANDSCAPE = { width: 1000, height: 640 }
export const PORTRAIT = { width: 600, height: 960 }
/** The canvas holds this many pixels per unit, so it stays sharp on dense screens. */
export const SHARPNESS = 2

export const INK = '#24453a'
export const COLORS = {
  sky: 0xe9f3ea, hill: 0xd3e6d3, card: 0xfffefa, line: 0xc9d8c8, forest: 0x2d6a4f,
  soft: 0xeaf2ea, picked: 0xfbe3b4, pickedLine: 0xc98a2b,
}

const FONT = "'DM Sans', 'Avenir Next', Avenir, system-ui, sans-serif"

interface ButtonOptions {
  primary?: boolean
  picked?: boolean
  size?: number
  disabled?: boolean
}

export interface GameButton {
  box: GameObjects.Container
  height: number
  press: () => void
  setPicked: (picked: boolean) => void
}

/** Shared layout, buttons and keyboard control for every screen of the game. */
export abstract class BaseScene extends Scene {
  protected W = 0
  protected H = 0
  protected portrait = false
  protected calm = false
  private buttons: { at: () => { x: number; y: number; w: number; h: number }; press: () => void; box: GameObjects.Container }[] = []
  private focused = -1
  private ring?: GameObjects.Graphics

  /** Call first in create(). */
  protected begin(): void {
    this.W = this.scale.width / SHARPNESS
    this.H = this.scale.height / SHARPNESS
    this.portrait = this.H > this.W
    this.calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    this.cameras.main.setZoom(SHARPNESS).centerOn(this.W / 2, this.H / 2)
    this.buttons = []
    this.focused = -1
    this.ring = undefined
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => this.onKey(event))
  }

  protected backdrop(): void {
    const g = this.add.graphics()
    g.fillStyle(COLORS.sky).fillRect(0, 0, this.W, this.H)
    g.fillStyle(0xf8e7bd).fillCircle(this.W - 70, 62, 34)
    g.fillStyle(COLORS.hill).fillEllipse(this.W * 0.2, this.H + 30, this.W * 0.9, 220).fillEllipse(this.W * 0.85, this.H + 40, this.W * 0.8, 260)
  }

  /** Text sizes are given for a laptop; phones get larger ones so they read the same. */
  protected fs(size: number): number {
    return Math.round(size * (this.portrait ? 1.45 : 1))
  }

  protected write(x: number, y: number, text: string, size: number, style: { bold?: boolean; color?: string; wrap?: number; align?: string; origin?: [number, number] } = {}): GameObjects.Text {
    const t = this.add.text(x, y, text, {
      fontFamily: FONT,
      fontSize: `${this.fs(size)}px`,
      fontStyle: style.bold ? 'bold' : 'normal',
      color: style.color ?? INK,
      align: style.align ?? 'center',
      lineSpacing: 5,
      wordWrap: style.wrap ? { width: style.wrap } : undefined,
      resolution: SHARPNESS,
    })
    return t.setOrigin(...(style.origin ?? [0.5, 0.5]))
  }

  /** A button centered on x, with its top at y. It grows to fit its label. */
  protected button(x: number, y: number, width: number, label: string, onPress: () => void, options: ButtonOptions = {}): GameButton {
    const text = this.write(0, 0, label, options.size ?? 17, { bold: true, wrap: width - 28, color: options.primary ? '#ffffff' : options.disabled ? '#7d8b82' : INK })
    const height = Math.max(this.portrait ? 72 : 46, text.height + 20)
    const bg = this.add.graphics()
    const paint = (picked: boolean) => {
      bg.clear()
      bg.fillStyle(options.primary ? COLORS.forest : picked ? COLORS.picked : options.disabled ? 0xe3e8e2 : COLORS.card)
      bg.fillRoundedRect(-width / 2, -height / 2, width, height, 14)
      bg.lineStyle(picked ? 3 : 2, picked ? COLORS.pickedLine : options.primary ? 0x1d4a37 : COLORS.line)
      bg.strokeRoundedRect(-width / 2, -height / 2, width, height, 14)
    }
    paint(options.picked ?? false)
    const box = this.add.container(x, y + height / 2, [bg, text])
    const press = () => { if (!options.disabled) onPress() }
    if (!options.disabled) {
      box.add(this.add.zone(0, 0, width, height).setInteractive({ useHandCursor: true }).on('pointerup', press))
      this.focusable(box, width, height, press)
    }
    return { box, height, press, setPicked: paint }
  }

  /** Lets the arrow keys reach something and Enter or Space press it. */
  protected focusable(box: GameObjects.Container, w: number, h: number, press: () => void): void {
    this.buttons.push({ box, press, at: () => ({ x: box.x - w / 2, y: box.y - h / 2, w, h }) })
  }

  protected card(x: number, y: number, width: number, height: number): GameObjects.Graphics {
    const g = this.add.graphics()
    g.fillStyle(COLORS.forest, 0.08).fillRoundedRect(x + 3, y + 6, width, height, 24)
    g.fillStyle(COLORS.card).fillRoundedRect(x, y, width, height, 24)
    g.lineStyle(2, COLORS.line).strokeRoundedRect(x, y, width, height, 24)
    return g
  }

  /** Reads a change out to screen readers. */
  protected say(text: string): void {
    const live = this.game.canvas.parentElement?.parentElement?.querySelector('[data-game-live]')
    if (live) live.textContent = text
  }

  private onKey(event: KeyboardEvent): void {
    const list = this.buttons.filter((b) => b.box.active && b.box.visible)
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    if (step && list.length) {
      event.preventDefault()
      const from = this.focused < 0 ? (step > 0 ? -1 : 0) : this.focused
      this.focused = (from + step + list.length) % list.length
      const { x, y, w, h } = list[this.focused].at()
      this.ring ??= this.add.graphics().setDepth(100)
      this.ring.clear().lineStyle(4, 0x1c6dd0).strokeRoundedRect(x - 5, y - 5, w + 10, h + 10, 17)
    } else if ((event.key === 'Enter' || event.key === ' ') && list[this.focused]) {
      event.preventDefault()
      const target = list[this.focused]
      this.focused = -1
      this.ring?.clear()
      target.press()
    }
  }
}
