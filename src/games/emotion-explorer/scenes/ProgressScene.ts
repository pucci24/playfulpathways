import { GameObjects, Scene } from 'phaser'
import { CreatureEntity } from '../creatures/CreatureEntity'
import { emotionExplorerGameState } from '../GameState'
import { CREATURE_PARTS } from '../creatures/creatureConfig'

interface ResetConfirmState {
  showing: boolean
}

/**
 * ProgressScene displays the player's saved progress for Emotion Explorer.
 *
 * Phase 1 Stage 4 responsibilities:
 * - Show collected essence by emotion type
 * - Show completed situations
 * - Show unlocked creature parts
 * - Show currently equipped creature parts
 * - Provide navigation back to TitleScene
 * - Offer Reset Progress with explicit confirmation dialog
 * - Reset only affects Emotion Explorer's localStorage key
 * - No timers, no punishment, large touch-friendly controls
 */
export class ProgressScene extends Scene {
  private creature!: CreatureEntity
  private statusText!: GameObjects.Text
  private resetConfirm: ResetConfirmState = { showing: false }
  private confirmButtons: GameObjects.GameObject[] = []

  constructor() {
    super({ key: 'ProgressScene' })
  }

  create(): void {
    const { width, height } = this.scale
    const cx = width / 2

    // Background band (forest green)
    const bg = new GameObjects.Rectangle(this, 0, 0, width, height, 0x2d6a4f)
    bg.setOrigin(0)
    this.add.existing(bg)

    // Title
    const title = new GameObjects.Text(this, cx, 45, 'Your Progress', {
      fontSize: '30px',
      color: '#ffffff',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    title.setOrigin(0.5)
    this.add.existing(title)

    const subtitle = new GameObjects.Text(this, cx, 85, 'What you have discovered so far', {
      fontSize: '17px',
      color: '#e8d2b5',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    subtitle.setOrigin(0.5)
    this.add.existing(subtitle)

    // Creature preview showing currently equipped parts
    const savedConfig = emotionExplorerGameState.getCreatureConfig()
    this.creature = new CreatureEntity(this, savedConfig)
    this.creature.setPosition(cx, 185)
    this.creature.setEmotion('calm')

    // Creature label
    const creatureLabel = new GameObjects.Text(this, cx, 295, 'Your Creature', {
      fontSize: '17px',
      color: '#ffffff',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    creatureLabel.setOrigin(0.5)
    this.add.existing(creatureLabel)

    // Progress sections
    this.renderEssenceSection(cx, 345)
    this.renderSituationsSection(cx, 480)
    this.renderPartsSection(cx, 615)

    // Back button
    const backBtn = new GameObjects.Rectangle(this, cx, height - 75, 240, 56, 0x4a5a50)
    backBtn.setOrigin(0.5)
    backBtn.setAlpha(0.9)
    backBtn.setInteractive({ useHandCursor: true })
    backBtn.on('pointerdown', () => {
      this.scene.stop()
      this.scene.start('TitleScene')
    })
    this.add.existing(backBtn)

    const backText = new GameObjects.Text(this, cx, height - 75, 'Back', {
      fontSize: '19px',
      color: '#ffffff',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    backText.setOrigin(0.5)
    this.add.existing(backText)

    // Reset Progress button (above back)
    const resetBtn = new GameObjects.Rectangle(this, cx, height - 140, 300, 56, 0xd67a6b)
    resetBtn.setOrigin(0.5)
    resetBtn.setAlpha(0.9)
    resetBtn.setInteractive({ useHandCursor: true })
    resetBtn.on('pointerdown', () => {
      this.showResetConfirm()
    })
    this.add.existing(resetBtn)

    const resetText = new GameObjects.Text(this, cx, height - 140, 'Reset Progress', {
      fontSize: '18px',
      color: '#ffffff',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    resetText.setOrigin(0.5)
    this.add.existing(resetText)

    // Status text (bottom area, above buttons)
    this.statusText = new GameObjects.Text(this, cx, height - 200, '', {
      fontSize: '15px',
      color: '#a8c4b0',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    this.statusText.setOrigin(0.5)
    this.add.existing(this.statusText)

    // Keyboard: Escape returns to title
    this.input.keyboard?.on('keydown-ESC', () => {
      this.scene.stop()
      this.scene.start('TitleScene')
    })
  }

  /** Render the collected essence section. */
  private renderEssenceSection(cx: number, y: number): void {
    const label = new GameObjects.Text(this, cx, y, 'Calm Essence Collected', {
      fontSize: '17px',
      color: '#ffffff',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    label.setOrigin(0.5)
    this.add.existing(label)

    const emotionLabels: Record<string, string> = {
      calm: 'Calm',
      happy: 'Happy',
      sad: 'Sad',
      scared: 'Scared',
      angry: 'Angry',
      excited: 'Excited',
      shy: 'Shy',
    }

    const essence = emotionExplorerGameState.getData().collectedEssence
    const entries = Object.entries(essence).filter(([, count]) => count > 0)

    if (entries.length === 0) {
      const none = new GameObjects.Text(this, cx, y + 40, 'None yet — keep exploring!', {
        fontSize: '16px',
        color: '#a8c4b0',
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      })
      none.setOrigin(0.5)
      this.add.existing(none)
      return
    }

    const gap = 55
    const startX = cx - ((entries.length - 1) * gap) / 2
    entries.forEach(([emotionType, count], i) => {
      const x = startX + i * gap
      const displayName = emotionLabels[emotionType] ?? emotionType

      const essenceText = new GameObjects.Text(
        this,
        x,
        y + 40,
        `${displayName}: ${count}`,
        {
          fontSize: '16px',
          color: '#e8d2b5',
          fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
        },
      )
      essenceText.setOrigin(0.5)
      this.add.existing(essenceText)
    })
  }

  /** Render the completed situations section. */
  private renderSituationsSection(cx: number, y: number): void {
    const label = new GameObjects.Text(this, cx, y, 'Places Explored', {
      fontSize: '17px',
      color: '#ffffff',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    label.setOrigin(0.5)
    this.add.existing(label)

    const situationLabels: Record<string, string> = {
      'calm-1': 'Garden of Calm',
    }

    const completed = emotionExplorerGameState.getData().completedSituations

    if (completed.length === 0) {
      const none = new GameObjects.Text(this, cx, y + 40, 'None yet — keep exploring!', {
        fontSize: '16px',
        color: '#a8c4b0',
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      })
      none.setOrigin(0.5)
      this.add.existing(none)
      return
    }

    const gap = 55
    const startX = cx - ((completed.length - 1) * gap) / 2
    completed.forEach((situationId, i) => {
      const x = startX + i * gap
      const displayName = situationLabels[situationId] ?? situationId

      const statusText = new GameObjects.Text(this, x, y + 40, displayName, {
        fontSize: '16px',
        color: '#6ecb63',
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      })
      statusText.setOrigin(0.5)
      this.add.existing(statusText)
    })
  }

  /** Render the unlocked creature parts section. */
  private renderPartsSection(cx: number, y: number): void {
    const label = new GameObjects.Text(this, cx, y, 'Unlocked Creature Parts', {
      fontSize: '17px',
      color: '#ffffff',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    label.setOrigin(0.5)
    this.add.existing(label)

    const unlocked = emotionExplorerGameState.getData().unlockedParts
    const categories = ['body', 'belly', 'eyes', 'mouth', 'ears', 'accessory']

    const lines: string[] = []
    categories.forEach((cat) => {
      const parts = CREATURE_PARTS.filter(
        (p) => p.category === cat && unlocked.includes(p.id),
      )
      if (parts.length > 0) {
        const names = parts.map((p) => p.label).join(', ')
        lines.push(`${cat.charAt(0).toUpperCase() + cat.slice(1)}: ${names}`)
      }
    })

    const startY = y + 40
    lines.forEach((line, i) => {
      const partText = new GameObjects.Text(this, cx, startY + i * 32, line, {
        fontSize: '15px',
        color: '#a8c4b0',
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      })
      partText.setOrigin(0.5)
      this.add.existing(partText)
    })

    if (lines.length === 0) {
      const none = new GameObjects.Text(this, cx, startY, 'None yet.', {
        fontSize: '16px',
        color: '#a8c4b0',
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      })
      none.setOrigin(0.5)
      this.add.existing(none)
    }
  }


  /** Show the reset confirmation dialog. */
  private showResetConfirm(): void {
    this.resetConfirm.showing = true

    // Dim background overlay
    const overlay = new GameObjects.Rectangle(
      this,
      0,
      0,
      this.scale.width,
      this.scale.height,
      0x000000,
    )
    overlay.setOrigin(0)
    overlay.setAlpha(0.6)
    this.add.existing(overlay)
    this.confirmButtons.push(overlay)

    // Confirm dialog panel
    const panel = new GameObjects.Rectangle(
      this,
      this.scale.width / 2,
      this.scale.height / 2,
      440,
      260,
      0x2d6a4f,
    )
    panel.setOrigin(0.5)
    panel.setAlpha(0.95)
    this.add.existing(panel)
    this.confirmButtons.push(panel)

    const confirmTitle = new GameObjects.Text(
      this,
      this.scale.width / 2,
      this.scale.height / 2 - 70,
      'Reset Progress?',
      {
        fontSize: '22px',
        color: '#ffffff',
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      },
    )
    confirmTitle.setOrigin(0.5)
    this.add.existing(confirmTitle)
    this.confirmButtons.push(confirmTitle)

    const confirmBody = new GameObjects.Text(
      this,
      this.scale.width / 2,
      this.scale.height / 2 - 20,
      'This will erase all your saved\ncreature progress and unlocks.\nIt cannot be undone.',
      {
        fontSize: '16px',
        color: '#e8d2b5',
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
        align: 'center',
      },
    )
    confirmBody.setOrigin(0.5)
    confirmBody.setLineSpacing(10)
    this.add.existing(confirmBody)
    this.confirmButtons.push(confirmBody)

    // Yes button
    const yesBtn = new GameObjects.Rectangle(
      this,
      this.scale.width / 2 - 110,
      this.scale.height / 2 + 55,
      180,
      52,
      0xd67a6b,
    )
    yesBtn.setOrigin(0.5)
    yesBtn.setAlpha(0.9)
    yesBtn.setInteractive({ useHandCursor: true })
    yesBtn.on('pointerdown', () => {
      this.doReset()
    })
    this.add.existing(yesBtn)
    this.confirmButtons.push(yesBtn)

    const yesText = new GameObjects.Text(
      this,
      this.scale.width / 2 - 110,
      this.scale.height / 2 + 55,
      'Yes, Reset',
      {
        fontSize: '17px',
        color: '#ffffff',
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      },
    )
    yesText.setOrigin(0.5)
    this.add.existing(yesText)
    this.confirmButtons.push(yesText)

    // No button
    const noBtn = new GameObjects.Rectangle(
      this,
      this.scale.width / 2 + 110,
      this.scale.height / 2 + 55,
      180,
      52,
      0x4a5a50,
    )
    noBtn.setOrigin(0.5)
    noBtn.setAlpha(0.9)
    noBtn.setInteractive({ useHandCursor: true })
    noBtn.on('pointerdown', () => {
      this.hideResetConfirm()
    })
    this.add.existing(noBtn)
    this.confirmButtons.push(noBtn)

    const noText = new GameObjects.Text(
      this,
      this.scale.width / 2 + 110,
      this.scale.height / 2 + 55,
      'Cancel',
      {
        fontSize: '17px',
        color: '#ffffff',
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      },
    )
    noText.setOrigin(0.5)
    this.add.existing(noText)
    this.confirmButtons.push(noText)
  }

  /** Hide the reset confirmation dialog. */
  private hideResetConfirm(): void {
    this.resetConfirm.showing = false
    this.confirmButtons.forEach((obj) => {
      this.children.remove(obj, true)
    })
    this.confirmButtons = []
  }

  /** Perform the actual reset of Emotion Explorer progress only. */
  private doReset(): void {
    emotionExplorerGameState.reset()
    this.hideResetConfirm()
    this.statusText.setText('Progress has been reset. Start a new adventure!')
  }

  /** Called automatically by Phaser when the scene shuts down. */
  shutdown(): void {
    if (this.creature) {
      this.creature.destroy()
    }
  }
}
