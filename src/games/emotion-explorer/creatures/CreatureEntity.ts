import { GameObjects, type Scene } from 'phaser'
import type { CreatureConfig, EmotionType } from '../types'

const INK = 0x24453a
const num = (hex: string) => parseInt(hex.replace('#', ''), 16)
const darker = (color: number) => {
  const part = (shift: number) => Math.round(((color >> shift) & 255) * 0.82) << shift
  return part(16) | part(8) | part(0)
}

/** The player's creature. It's drawn from its parts, so what you pick is what you see. */
export class CreatureEntity extends GameObjects.Container {
  private art: GameObjects.Graphics
  private config: CreatureConfig
  private emotion: EmotionType = 'happy'

  constructor(scene: Scene, x: number, y: number, config: CreatureConfig, scale = 1) {
    super(scene, x, y)
    this.config = config
    this.art = new GameObjects.Graphics(scene)
    this.add(this.art)
    this.setScale(scale)
    scene.add.existing(this)
    this.draw()
  }

  applyConfig(config: CreatureConfig): void {
    this.config = config
    this.draw()
  }

  setEmotion(emotion: EmotionType): void {
    this.emotion = emotion
    this.draw()
  }

  private draw(): void {
    const g = this.art
    const { parts } = this.config
    const body = num(this.config.bodyColor)
    const wide = parts.body === 'plump' ? 66 : 54
    g.clear()
    g.fillStyle(0x24453a, 0.12).fillEllipse(0, 74, wide * 1.8, 16)

    // Feet and ears sit behind the body
    g.fillStyle(darker(body)).fillEllipse(-22, 68, 30, 18).fillEllipse(22, 68, 30, 18)
    g.fillStyle(body)
    if (parts.ears === 'pointy') {
      g.fillTriangle(-wide + 4, -28, -wide - 2, -86, -14, -52).fillTriangle(wide - 4, -28, wide + 2, -86, 14, -52)
      g.fillStyle(0xf2c3b8).fillTriangle(-wide + 10, -40, -wide + 5, -70, -26, -52).fillTriangle(wide - 10, -40, wide - 5, -70, 26, -52)
    } else {
      g.fillCircle(-36, -56, 19).fillCircle(36, -56, 19)
      g.fillStyle(0xf2c3b8).fillCircle(-36, -56, 10).fillCircle(36, -56, 10)
    }
    g.fillStyle(body).fillRoundedRect(-wide, -62, wide * 2, 132, parts.body === 'plump' ? 62 : 52)
    g.fillEllipse(-wide, 14, 24, 40).fillEllipse(wide, 14, 24, 40) // arms

    g.fillStyle(num(this.config.bellyColor))
    if (parts.belly === 'patch') {
      g.fillRoundedRect(-26, 12, 52, 44, 10)
      g.lineStyle(2.5, 0xc98f7d)
      for (let i = 0; i < 4; i++) g.lineBetween(-20 + i * 13, 8, -20 + i * 13, 17).lineBetween(-20 + i * 13, 51, -20 + i * 13, 60)
    } else g.fillEllipse(0, 34, 66, 58)

    this.drawFace(g, parts.eyes === 'sleepy' || this.emotion === 'calm', parts.mouth === 'small')

    if (parts.accessory === 'bow') {
      g.fillStyle(0xe0637f).fillTriangle(0, -62, -26, -78, -26, -48).fillTriangle(0, -62, 26, -78, 26, -48)
      g.fillStyle(0xc04a66).fillCircle(0, -62, 8)
    }
  }

  private drawFace(g: GameObjects.Graphics, sleepy: boolean, smallMouth: boolean): void {
    const big = this.emotion === 'scared' || this.emotion === 'excited' ? 15 : 12
    for (const x of [-21, 21]) {
      if (sleepy) {
        g.lineStyle(4, INK).beginPath().arc(x, -26, 9, 0.15 * Math.PI, 0.85 * Math.PI).strokePath()
        continue
      }
      g.fillStyle(num(this.config.eyeColor)).fillCircle(x, -24, big)
      g.fillStyle(INK).fillCircle(x, -22, 6)
      g.fillStyle(0xffffff).fillCircle(x + 2.5, -25, 2.2)
    }
    if (this.emotion === 'angry') g.lineStyle(4, INK).lineBetween(-32, -44, -14, -37).lineBetween(32, -44, 14, -37)
    g.fillStyle(0xf2a7a0, 0.55).fillEllipse(-36, -7, 13, 8).fillEllipse(36, -7, 13, 8)

    const w = smallMouth ? 7 : 12
    g.lineStyle(4, INK).beginPath()
    if (this.emotion === 'sad') g.arc(0, 6, w, 1.15 * Math.PI, 1.85 * Math.PI)
    else if (this.emotion === 'scared') { g.strokeEllipse(0, -3, 12, 10); return }
    else g.arc(0, -10, w, 0.15 * Math.PI, 0.85 * Math.PI)
    g.strokePath()
  }
}
