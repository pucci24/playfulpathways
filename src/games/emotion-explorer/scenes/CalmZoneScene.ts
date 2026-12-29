import { GameObjects, Scene } from 'phaser'
import { CreatureEntity } from '../creatures/CreatureEntity'
import { emotionExplorerGameState } from '../GameState'

/**
 * CalmZoneScene is the Garden of Calm environment.
 *
 * Phase 1 Stage 2 responsibilities:
 * - Display a visually distinct calm-themed environment
 * - Show an interactive feeling stone that triggers the situation
 * - Display the player's creature using the existing CreatureEntity system
 * - Provide navigation back to HubScene
 * - No timers, no punishment, simple pointer/keyboard controls
 */
export class CalmZoneScene extends Scene {
  private creature!: CreatureEntity
  private statusText!: GameObjects.Text

  constructor() {
    super({ key: 'CalmZoneScene' })
  }

  create(): void {
    const { width, height } = this.scale
    const cx = width / 2
    const cy = height / 2

    // Soft calm-green background
    const bg = new GameObjects.Rectangle(this, 0, 0, width, height, 0x6ecb63)
    bg.setOrigin(0)
    this.add.existing(bg)

    // Gentle warm-ochre sun in the corner
    const sun = this.add.circle(width - 100, 100, 60, 0xa66b28)
    sun.setAlpha(0.25)

    // Zone title
    const title = new GameObjects.Text(this, cx, 50, 'Garden of Calm', {
      fontSize: '30px',
      color: '#ffffff',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    title.setOrigin(0.5)
    this.add.existing(title)

    const subtitle = new GameObjects.Text(this, cx, 90, 'A quiet place to breathe', {
      fontSize: '16px',
      color: '#e8d2b5',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    subtitle.setOrigin(0.5)
    this.add.existing(subtitle)

    // Decorative soft shapes (stones, leaves)
    const leaf1 = this.add.circle(cx - 160, cy - 40, 30, 0x8fa796)
    leaf1.setAlpha(0.6)
    const leaf2 = this.add.circle(cx + 160, cy + 40, 28, 0x8fa796)
    leaf2.setAlpha(0.6)

    // Creature preview using the existing composable creature system
    const savedConfig = emotionExplorerGameState.getCreatureConfig()
    this.creature = new CreatureEntity(this, savedConfig)
    this.creature.setPosition(cx, cy - 60)
    this.creature.setEmotion('calm')

    // Feeling stone - the interactive situation trigger
    const stoneSize = 110
    const feelingStone = new GameObjects.Rectangle(this, cx, cy + 60, stoneSize, stoneSize, 0x8fa796)
    feelingStone.setOrigin(0.5)
    feelingStone.setAlpha(0.9)
    feelingStone.setInteractive({ useHandCursor: true })
    feelingStone.on('pointerover', () => feelingStone.setAlpha(1))
    feelingStone.on('pointerout', () => feelingStone.setAlpha(0.9))
    feelingStone.on('pointerdown', () => {
      this.statusText.setText('A feeling stone is calling…')
      this.creature.setEmotion('shy')
      this.scene.start('SituationScene')
    })
    this.add.existing(feelingStone)

    const stoneLabel = new GameObjects.Text(this, cx, cy + 150, 'Feeling Stone', {
      fontSize: '14px',
      color: '#ffffff',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    stoneLabel.setOrigin(0.5)
    this.add.existing(stoneLabel)

    // Back button (bottom-left)
    const backBtn = new GameObjects.Rectangle(this, 110, height - 55, 150, 52, 0xe8d2b5)
    backBtn.setOrigin(0.5)
    backBtn.setAlpha(0.9)
    backBtn.setInteractive({ useHandCursor: true })
    backBtn.on('pointerover', () => backBtn.setAlpha(1))
    backBtn.on('pointerout', () => backBtn.setAlpha(0.9))
    backBtn.on('pointerdown', () => {
      this.scene.stop()
      this.scene.start('HubScene')
    })
    this.add.existing(backBtn)

    const backText = new GameObjects.Text(this, 110, height - 55, 'Back', {
      fontSize: '18px',
      color: '#2d6a4f',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    backText.setOrigin(0.5)
    this.add.existing(backText)

    // Status text (bottom-center)
    this.statusText = new GameObjects.Text(this, cx, height - 110, 'Tap the feeling stone to begin', {
      fontSize: '15px',
      color: '#a8c4b0',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    this.statusText.setOrigin(0.5)
    this.add.existing(this.statusText)

    // Keyboard accessibility: Escape returns to hub
    this.input.keyboard?.on('keydown-ESC', () => {
      this.scene.stop()
      this.scene.start('HubScene')
    })
  }
}
