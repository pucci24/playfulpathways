import { GameObjects, Scene } from 'phaser'
import { emotionExplorerGameState } from '../GameState'

/**
 * BodyMapActivityScene helps children identify where they feel emotions
 * in their bodies using an illustrated body outline.
 *
 * Features:
 * - Body outline with clickable sensation zones
 * - Multiple zones can be selected (no wrong answers)
 * - Educational text about body-emotion connections
 * - Return to board on completion
 */
export class BodyMapActivityScene extends Scene {
  private bodyOutline!: GameObjects.Image
  private emotionText!: GameObjects.Text
  private instructionText!: GameObjects.Text
  private sensationButtons: Map<string, GameObjects.Image> = new Map()
  private selectedSensations: Set<string> = new Set()
  private proceedButton!: GameObjects.Image
  private proceedText!: GameObjects.Text
  private statusText!: GameObjects.Text

  private static readonly SENSATION_LABELS: Record<string, string> = {
    head: 'Head / Mind',
    chest: 'Chest / Heart',
    stomach: 'Stomach / Belly',
    hands: 'Hands / Arms',
    legs: 'Legs / Feet',
    throat: 'Throat',
  }

  constructor() {
    super({ key: 'BodyMapActivityScene' })
  }

  init(data: { spaceId: string }): void {
    // Store spaceId for completion tracking
    ;(this as any).spaceId = data.spaceId
  }

  create(): void {
    const { width, height } = this.scale
    const cx = width / 2
    const cy = height / 2

    // Overlay
    const overlay = this.add.rectangle(0, 0, width, height, 0x000000, 0.5)
    overlay.setOrigin(0)
    overlay.setDepth(10)

    // Title
    const title = this.add.text(cx, 60, 'Where do you feel it?', {
      fontSize: '24px',
      color: '#2d6a4f',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    title.setOrigin(0.5)
    title.setDepth(15)

    // Emotion label
    this.emotionText = this.add.text(cx, 100, '', {
      fontSize: '18px',
      color: '#d67a6b',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    this.emotionText.setOrigin(0.5)
    this.emotionText.setDepth(15)

    // Body outline
    this.bodyOutline = this.add.image(cx, cy - 20, 'body-outline')
    this.bodyOutline.setDepth(15)

    // Instruction
    this.instructionText = this.add.text(cx, cy + 100, 'Tap any part of the body where you might feel this emotion.', {
      fontSize: '15px',
      color: '#555555',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      align: 'center',
      wordWrap: { width: 300 },
    })
    this.instructionText.setOrigin(0.5)
    this.instructionText.setDepth(15)

    // Sensation zones (invisible clickable areas over body parts)
    const zones = ['head', 'throat', 'chest', 'stomach', 'hands', 'legs']
    const zonePositions: Record<string, { x: number; y: number }> = {
      head: { x: cx - 20, y: cy - 85 },
      throat: { x: cx - 8, y: cy - 65 },
      chest: { x: cx - 12, y: cy - 30 },
      stomach: { x: cx - 12, y: cy + 10 },
      hands: { x: cx - 40, y: cy - 20 },
      legs: { x: cx, y: cy + 60 },
    }

    zones.forEach((zone) => {
      const pos = zonePositions[zone]
      const btn = this.add.image(pos.x, pos.y, `sensation-${zone}`)
      btn.setDepth(16)
      btn.setInteractive({ useHandCursor: true })
      btn.on('pointerdown', () => this.toggleSensation(zone, btn))
      this.sensationButtons.set(zone, btn)
    })

    // Status text
    this.statusText = this.add.text(cx, cy + 130, '', {
      fontSize: '15px',
      color: '#2d6a4f',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      align: 'center',
      wordWrap: { width: 300 },
    })
    this.statusText.setOrigin(0.5)
    this.statusText.setDepth(15)

    // Proceed button (hidden initially)
    this.proceedButton = this.add.image(cx, cy + 180, 'button-primary')
    this.proceedButton.setDepth(16)
    this.proceedButton.setVisible(false)
    this.proceedButton.setInteractive({ useHandCursor: true })
    this.proceedButton.on('pointerdown', () => this.completeActivity())

    this.proceedText = this.add.text(cx, cy + 180, 'Continue', {
      fontSize: '16px',
      color: '#ffffff',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    this.proceedText.setOrigin(0.5)
    this.proceedText.setDepth(17)
    this.proceedText.setVisible(false)

    // Set emotion based on space (Thunder Peaks = scared)
    this.emotionText.setText('Scared / Afraid')
    this.statusText.setText('Everyone feels fear in different places. Tap where you might feel it.')
  }

  private toggleSensation(zone: string, btn: GameObjects.Image): void {
    if (this.selectedSensations.has(zone)) {
      this.selectedSensations.delete(zone)
      btn.setAlpha(0)
    } else {
      this.selectedSensations.add(zone)
      btn.setAlpha(0.6)
    }

    this.statusText.setText(
      `You selected: ${Array.from(this.selectedSensations)
        .map((z) => BodyMapActivityScene.SENSATION_LABELS[z] || z)
        .join(', ')}`
    )

    if (this.selectedSensations.size > 0) {
      this.proceedButton.setVisible(true)
      this.proceedText.setVisible(true)
    } else {
      this.proceedButton.setVisible(false)
      this.proceedText.setVisible(false)
    }
  }

  private completeActivity(): void {
    emotionExplorerGameState.completeActivity('body-map-' + ((this as any).spaceId || 'unknown'))
    this.scene.stop()
    this.scene.wake('BoardScene')
  }
}