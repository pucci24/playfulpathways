import { GameObjects, Scene } from 'phaser'
import { CreatureEntity } from '../creatures/CreatureEntity'
import { emotionExplorerGameState } from '../GameState'

/**
 * TitleScene is the main menu for Emotion Explorer.
 *
 * Phase 0 responsibilities:
 * - Display title and creature preview
 * - Show saved progress state (persistence verification)
 * - Offer audio toggle (accessibility: optional audio)
 * - Offer "Start" and "Customize" buttons (placeholders for Phase 1 zones)
 *
 * No timers, no punishment, simple pointer/keyboard controls.
 */
export class TitleScene extends Scene {
  private creature!: CreatureEntity
  private audioToggle!: GameObjects.Text
  private statusText!: GameObjects.Text

  constructor() {
    super({ key: 'TitleScene' })
  }

  create(): void {
    const { width, height } = this.scale
    const cx = width / 2
    const cy = height / 2

    // Background band
    const bg = new GameObjects.Rectangle(this, 0, 0, width, height, 0x2d6a4f)
    bg.setOrigin(0)
    this.add.existing(bg)

    // Decorative warm-ochre circle
    const accent = this.add.circle(cx, cy - 60, 70, 0xa66b28)
    accent.setAlpha(0.15)

    // Title
    const title = new GameObjects.Text(
      this,
      cx,
      cy - 150,
      'Emotion Explorer',
      {
        fontSize: '34px',
        color: '#ffffff',
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      },
    )
    title.setOrigin(0.5)
    this.add.existing(title)

    const subtitle = new GameObjects.Text(
      this,
      cx,
      cy - 105,
      'A gentle world for exploring feelings',
      {
        fontSize: '17px',
        color: '#e8d2b5',
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      },
    )
    subtitle.setOrigin(0.5)
    this.add.existing(subtitle)

    // Creature preview (foundation for expressive customization)
    const savedConfig = emotionExplorerGameState.getCreatureConfig()
    this.creature = new CreatureEntity(this, savedConfig)
    this.creature.setPosition(cx, cy + 20)
    this.creature.setEmotion('happy')

    // Accessible button factory (bg rectangle + text, no container wrapper needed)
    const makeButton = (
      label: string,
      y: number,
      onClick: () => void,
    ): void => {
      const buttonBg = new GameObjects.Rectangle(this, cx, y, 220, 52, 0xe8d2b5)
      buttonBg.setOrigin(0.5, 0.5)
      buttonBg.setAlpha(0.9)
      buttonBg.setInteractive({ useHandCursor: true })
      buttonBg.on('pointerover', () => buttonBg.setAlpha(1))
      buttonBg.on('pointerout', () => buttonBg.setAlpha(0.9))
      buttonBg.on('pointerdown', onClick)

      const buttonText = new GameObjects.Text(this, cx, y, label, {
        fontSize: '18px',
        color: '#2d6a4f',
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      })
      buttonText.setOrigin(0.5)

      this.add.existing(buttonBg)
      this.add.existing(buttonText)
    }

    makeButton('Start Exploring', cy + 140, () => {
      this.scene.stop()
      this.scene.start('HubScene')
    })

    makeButton('Customize Creature', cy + 205, () => {
      this.scene.stop()
      this.scene.start('CustomizationScene')
    })

    makeButton('View Progress', cy + 270, () => {
      this.scene.stop()
      this.scene.start('ProgressScene')
    })

    // Audio toggle (accessibility: optional audio)
    const audioEnabled = emotionExplorerGameState.isAudioEnabled()
    this.audioToggle = new GameObjects.Text(
      this,
      cx,
      cy + 335,
      `Audio: ${audioEnabled ? 'On' : 'Off'}`,
      {
        fontSize: '15px',
        color: '#e8eadf',
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      },
    )
    this.audioToggle.setOrigin(0.5)
    this.audioToggle.setInteractive({ useHandCursor: true })
    this.audioToggle.on('pointerover', () => this.audioToggle.setColor('#ffffff'))
    this.audioToggle.on('pointerout', () =>
      this.audioToggle.setColor('#e8eadf'),
    )
    this.audioToggle.on('pointerdown', () => {
      const next = !emotionExplorerGameState.isAudioEnabled()
      emotionExplorerGameState.setAudioEnabled(next)
      this.audioToggle.setText(`Audio: ${next ? 'On' : 'Off'}`)
    })

    // Persistent progress status (verification that localStorage works)
    const data = emotionExplorerGameState.getData()
    const totalEssence = Object.values(data.collectedEssence).reduce(
      (sum, count) => sum + count,
      0,
    )
    const unlockedCount = data.unlockedParts.length
    const completedCount = data.completedSituations.length
    this.statusText = new GameObjects.Text(
      this,
      cx,
      height - 40,
      `Parts: ${unlockedCount} | Places: ${completedCount} | Essence: ${totalEssence}`,
      {
        fontSize: '13px',
        color: '#a8c4b0',
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      },
    )
    this.statusText.setOrigin(0.5)
    this.add.existing(this.statusText)

    // Keyboard accessibility: Enter activates the first button
    this.input.keyboard?.on('keydown-ENTER', () => {
      this.statusText.setText('Zones and adventures coming in Phase 2')
      this.creature.setEmotion('excited')
    })
  }
}
