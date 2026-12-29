import { GameObjects, Scene } from 'phaser'
import { CreatureEntity } from '../creatures/CreatureEntity'
import { emotionExplorerGameState } from '../GameState'

interface ZoneDefinition {
  emotionType: string
  label: string
  color: number
  situationId: string
}

const ZONES: ZoneDefinition[] = [
  { emotionType: 'happy', label: 'Garden of Joy', color: 0xf0b6ce, situationId: 'happy-1' },
  { emotionType: 'sad', label: 'Mistmarsh', color: 0x7aa2d6, situationId: 'sad-1' },
  { emotionType: 'scared', label: 'Thunder Peaks', color: 0x8a6fb8, situationId: 'scared-1' },
  { emotionType: 'angry', label: 'Ember Ridge', color: 0xd67a6b, situationId: 'angry-1' },
  { emotionType: 'excited', label: 'Sunspire', color: 0xe8d2b5, situationId: 'excited-1' },
  { emotionType: 'shy', label: 'Willow Glen', color: 0xd4a5a5, situationId: 'shy-1' },
  { emotionType: 'calm', label: 'Garden of Calm', color: 0x6ecb63, situationId: 'calm-1' },
]

/**
 * HubScene is the world map for Emotion Explorer.
 *
 * Phase 1 Stage 1 responsibilities:
 * - Display emotion-zone nodes as large clickable elements
 * - Show locked/unlocked state based on GameState progress
 * - Display the player's creature using the existing CreatureEntity system
 * - Provide navigation back to TitleScene
 * - No timers, no punishment, simple pointer/keyboard controls
 */
export class HubScene extends Scene {
  private creature!: CreatureEntity
  private statusText!: GameObjects.Text

  constructor() {
    super({ key: 'HubScene' })
  }

  create(): void {
    const { width, height } = this.scale
    const cx = width / 2
    const cy = height / 2

    // Background band (forest green, matching platform palette)
    const bg = new GameObjects.Rectangle(this, 0, 0, width, height, 0x2d6a4f)
    bg.setOrigin(0)
    this.add.existing(bg)

    // Decorative warm-ochre accent
    const accent = this.add.circle(cx, 80, 90, 0xa66b28)
    accent.setAlpha(0.15)

    // Title
    const title = new GameObjects.Text(this, cx, 50, 'The Hub', {
      fontSize: '34px',
      color: '#ffffff',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    title.setOrigin(0.5)
    this.add.existing(title)

    const subtitle = new GameObjects.Text(this, cx, 95, 'Choose a place to explore', {
      fontSize: '17px',
      color: '#e8d2b5',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    subtitle.setOrigin(0.5)
    this.add.existing(subtitle)

    // Creature preview using the existing composable creature system
    const savedConfig = emotionExplorerGameState.getCreatureConfig()
    this.creature = new CreatureEntity(this, savedConfig)
    this.creature.setPosition(cx, cy - 90)
    this.creature.setEmotion('happy')

    // Zone nodes arranged in two rows of three
    const nodeSize = 140
    const gap = 36
    const totalWidth = nodeSize * 3 + gap * 2
    const startX = cx - totalWidth / 2 + nodeSize / 2
    const startY = cy + 40

    ZONES.forEach((zone, index) => {
      const row = Math.floor(index / 3)
      const col = index % 3
      const x = startX + col * (nodeSize + gap)
      const y = startY + row * (nodeSize + gap)

      const isUnlocked = emotionExplorerGameState.isSituationCompleted(zone.situationId)

      // Node background
      const nodeBg = new GameObjects.Rectangle(this, x, y, nodeSize, nodeSize, isUnlocked ? zone.color : 0x4a5a50)
      nodeBg.setOrigin(0.5)
      nodeBg.setAlpha(isUnlocked ? 0.9 : 0.4)
      nodeBg.setInteractive({ useHandCursor: true })
      nodeBg.on('pointerover', () => nodeBg.setAlpha(isUnlocked ? 1 : 0.6))
      nodeBg.on('pointerout', () => nodeBg.setAlpha(isUnlocked ? 0.9 : 0.4))
      nodeBg.on('pointerdown', () => {
        if (zone.emotionType === 'calm') {
          if (isUnlocked) {
            this.statusText.setText('Explore the Garden of Calm')
            this.scene.stop()
            this.scene.start('CalmZoneScene')
          } else {
            this.statusText.setText(`${zone.label} is locked. Keep exploring to unlock it.`)
            this.creature.setEmotion('shy')
          }
        } else if (isUnlocked) {
          this.statusText.setText(`${zone.label} - adventure coming in Stage 2`)
          this.creature.setEmotion('excited')
        } else {
          this.statusText.setText(`${zone.label} is locked. Keep exploring to unlock it.`)
          this.creature.setEmotion('shy')
        }
      })
      this.add.existing(nodeBg)

      // Zone label
      const label = new GameObjects.Text(this, x, y - 8, zone.label, {
        fontSize: '15px',
        color: '#ffffff',
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      })
      label.setOrigin(0.5)
      this.add.existing(label)

      // Lock indicator for locked zones
      if (!isUnlocked) {
        const lock = new GameObjects.Text(this, x, y + 26, '🔒', {
          fontSize: '24px',
        })
        lock.setOrigin(0.5)
        this.add.existing(lock)
      }
    })

    // Back button (bottom-left)
    const backBtn = new GameObjects.Rectangle(this, 110, height - 55, 150, 52, 0xe8d2b5)
    backBtn.setOrigin(0.5)
    backBtn.setAlpha(0.9)
    backBtn.setInteractive({ useHandCursor: true })
    backBtn.on('pointerover', () => backBtn.setAlpha(1))
    backBtn.on('pointerout', () => backBtn.setAlpha(0.9))
    backBtn.on('pointerdown', () => {
      this.scene.stop()
      this.scene.start('TitleScene')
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
    this.statusText = new GameObjects.Text(this, cx, height - 110, 'Select a zone to explore', {
      fontSize: '15px',
      color: '#a8c4b0',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    this.statusText.setOrigin(0.5)
    this.add.existing(this.statusText)

    // Keyboard accessibility: Escape returns to title
    this.input.keyboard?.on('keydown-ESC', () => {
      this.scene.stop()
      this.scene.start('TitleScene')
    })
  }
}
