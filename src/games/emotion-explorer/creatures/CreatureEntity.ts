import { GameObjects } from 'phaser'
import type { Scene } from 'phaser'
import type { CreatureConfig, EmotionType } from '../types'

/**
 * Base creature entity built as a Phaser Container composed of separate
 * visual parts (bodyPart, belly, eyes, mouth). Each part can be independently
 * textured, tinted, and animated, which is the foundation for expressive
 * fluid animations and extensive customization.
 *
 * Accessibility: no timers are used inside the creature; all motion is
 * driven by optional tweens that can be disabled for reduced-motion users.
 */
export class CreatureEntity extends GameObjects.Container {
  private bodyPart: GameObjects.Rectangle
  private belly: GameObjects.Rectangle
  private eyes: GameObjects.Container
  private leftEye: GameObjects.Rectangle
  private rightEye: GameObjects.Rectangle
  private mouth: GameObjects.Rectangle
  private currentEmotion: EmotionType = 'neutral'

  constructor(scene: Scene, config: CreatureConfig) {
    super(scene, 0, 0)

    const bodyColor = this.parseColor(config.bodyColor)
    const bellyColor = this.parseColor(config.bellyColor)

    // Body part
    this.bodyPart = new GameObjects.Rectangle(scene, 0, 0, 90, 110, bodyColor)
    this.bodyPart.setOrigin(0.5, 0.5)

    // Belly part
    this.belly = new GameObjects.Rectangle(scene, 0, 8, 44, 44, bellyColor)
    this.belly.setOrigin(0.5, 0.5)

    // Eyes container
    this.eyes = new GameObjects.Container(scene, 0, -18)

    this.leftEye = new GameObjects.Rectangle(scene, -22, 0, 18, 18, 0xffffff)
    this.leftEye.setOrigin(0.5, 0.5)

    this.rightEye = new GameObjects.Rectangle(scene, 22, 0, 18, 18, 0xffffff)
    this.rightEye.setOrigin(0.5, 0.5)

    this.eyes.add([this.leftEye, this.rightEye])

    // Mouth part
    this.mouth = new GameObjects.Rectangle(scene, 0, 22, 24, 6, 0x1a3a30)
    this.mouth.setOrigin(0.5, 0.5)

    this.add([this.bodyPart, this.belly, this.eyes, this.mouth])

    scene.add.existing(this as unknown as GameObjects.GameObject)

    this.applyConfig(config)
    this.setEmotion('neutral')
  }

  /**
   * Applies a creature configuration, swapping part colors and tints.
   * Called on load and when the player customizes the creature.
   */
  applyConfig(config: CreatureConfig): void {
    this.bodyPart.fillColor = this.parseColor(config.bodyColor)
    this.belly.fillColor = this.parseColor(config.bellyColor)
    this.leftEye.fillColor = this.parseColor(config.eyeColor)
    this.rightEye.fillColor = this.parseColor(config.eyeColor)
  }

  /**
   * Sets the creature's displayed emotion. Changes part shapes/colors and
   * can be extended with tweens for fluid animation in later phases.
   * No timers are used; emotion changes are immediate or tween-driven.
   */
  setEmotion(emotion: EmotionType): void {
    this.currentEmotion = emotion

    // Reset to neutral base
    this.bodyPart.scale = 1
    this.bodyPart.fillColor = this.parseColor('#2d6a4f')
    this.mouth.scale = 1
    this.mouth.fillColor = 0x1a3a30
    this.leftEye.scale = 1
    this.rightEye.scale = 1
    this.leftEye.height = 18
    this.rightEye.height = 18
    this.mouth.height = 6
    this.mouth.y = 22

    switch (emotion) {
      case 'happy':
        this.bodyPart.fillColor = 0x6ecb63
        this.mouth.height = 10
        this.mouth.y = 26
        this.leftEye.scale = 1.1
        this.rightEye.scale = 1.1
        this.bodyPart.scale = 1.02
        break
      case 'sad':
        this.bodyPart.fillColor = 0x7aa2d6
        this.mouth.height = 4
        this.mouth.y = 28
        this.leftEye.height = 10
        this.rightEye.height = 10
        this.bodyPart.scale = 0.98
        break
      case 'scared':
        this.bodyPart.fillColor = 0x8a6fb8
        this.mouth.height = 8
        this.mouth.y = 20
        this.leftEye.scale = 1.3
        this.rightEye.scale = 1.3
        this.bodyPart.scale = 0.95
        break
      case 'angry':
        this.bodyPart.fillColor = 0xd67a6b
        this.mouth.height = 4
        this.mouth.y = 24
        this.leftEye.height = 8
        this.rightEye.height = 8
        this.bodyPart.scale = 1.0
        break
      case 'excited':
        this.bodyPart.fillColor = 0xf0b6ce
        this.mouth.height = 12
        this.mouth.y = 28
        this.leftEye.scale = 1.2
        this.rightEye.scale = 1.2
        this.bodyPart.scale = 1.05
        break
      case 'shy':
        this.bodyPart.fillColor = 0xd4a5a5
        this.mouth.height = 6
        this.mouth.y = 26
        this.leftEye.scale = 0.8
        this.rightEye.scale = 0.8
        this.bodyPart.scale = 0.97
        break
      case 'neutral':
      default:
        break
    }
  }

  /** Returns the currently displayed emotion. */
  getEmotion(): EmotionType {
    return this.currentEmotion
  }

  /** Converts a hex string like '#2d6a4f' to a Phaser color number. */
  private parseColor(hex: string): number {
    return parseInt(hex.replace('#', '0x'), 16)
  }
}
