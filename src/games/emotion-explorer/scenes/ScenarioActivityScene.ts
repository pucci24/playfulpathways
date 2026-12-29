import { GameObjects, Scene } from 'phaser'
import { emotionExplorerGameState } from '../GameState'
import type { ScenarioCard } from '../types'
import { SCENARIO_CARDS } from '../data/boardZones'

export class ScenarioActivityScene extends Scene {
  private scenario!: ScenarioCard
  private cardBg!: GameObjects.Image
  private titleText!: GameObjects.Text
  private situationText!: GameObjects.Text
  private emotionButtons: GameObjects.Text[] = []
  private proceedButton!: GameObjects.Image
  private proceedText!: GameObjects.Text
  private statusText!: GameObjects.Text
  private currentStep = 'emotion'

  constructor() {
    super({ key: 'ScenarioActivityScene' })
  }

  init(data: { spaceId: string }): void {
    // Find scenario by matching spaceId to scenario cards
    const scenarioMap: Record<string, string> = {
      'sad-marsh': 'scenario-left-out',
      'shy-glen': 'scenario-stop-playing',
    }
    const scenarioId = scenarioMap[data.spaceId] || 'scenario-left-out'
    this.scenario = SCENARIO_CARDS.find((s) => s.id === scenarioId) ?? SCENARIO_CARDS[0]
  }

  create(): void {
    const { width, height } = this.scale
    const cx = width / 2
    const cy = height / 2

    const overlay = this.add.rectangle(0, 0, width, height, 0x000000, 0.5)
    overlay.setOrigin(0)
    overlay.setDepth(10)

    this.cardBg = this.add.image(cx, cy - 40, 'scenario-card')
    this.cardBg.setDepth(15)
    this.cardBg.setDisplaySize(300, 380)

    this.titleText = this.add.text(cx, cy - 160, this.scenario.title, {
      fontSize: '22px',
      color: '#2d6a4f',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    this.titleText.setOrigin(0.5)
    this.titleText.setDepth(16)

    this.situationText = this.add.text(cx, cy - 90, this.scenario.situation, {
      fontSize: '16px',
      color: '#555555',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      align: 'center',
      wordWrap: { width: 260 },
    })
    this.situationText.setOrigin(0.5)
    this.situationText.setDepth(16)

    this.statusText = this.add.text(cx, cy + 100, 'How might they feel?', {
      fontSize: '16px',
      color: '#2d6a4f',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    this.statusText.setOrigin(0.5)
    this.statusText.setDepth(16)

    this.createEmotionButtons(cx, cy + 160)

    this.proceedButton = this.add.image(cx, cy + 260, 'button-primary')
    this.proceedButton.setDepth(16)
    this.proceedButton.setVisible(false)
    this.proceedButton.setInteractive({ useHandCursor: true })
    this.proceedButton.on('pointerdown', () => this.nextStep())

    this.proceedText = this.add.text(cx, cy + 260, 'Continue', {
      fontSize: '16px',
      color: '#ffffff',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    this.proceedText.setOrigin(0.5)
    this.proceedText.setDepth(17)
    this.proceedText.setVisible(false)
  }

  private createEmotionButtons(cx: number, y: number): void {
    this.emotionButtons.forEach((btn) => btn.destroy())
    this.emotionButtons = []

    const options = this.getCurrentOptions()
    const startX = cx - ((options.length - 1) * 95) / 2

    options.forEach((option, i) => {
      const x = startX + i * 95
      const btn = this.add.text(x, y, option, {
        fontSize: '14px',
        color: '#2d6a4f',
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
        backgroundColor: '#e8f5f0',
        padding: { x: 12, y: 8 },
      })
      btn.setOrigin(0.5)
      btn.setDepth(16)
      btn.setInteractive({ useHandCursor: true })
      btn.on('pointerdown', () => this.selectOption(option, btn))
      this.emotionButtons.push(btn)
    })
  }

  private getCurrentOptions(): string[] {
    switch (this.currentStep) {
      case 'emotion':
        return this.scenario.emotionOptions
      case 'body':
        return this.scenario.bodySensationOptions
      case 'needs':
        return this.scenario.needsOptions
      case 'response':
        return this.scenario.responseOptions
      default:
        return []
    }
  }

  private selectOption(option: string, btn: GameObjects.Text): void {
    this.emotionButtons.forEach((b) => {
      b.setBackgroundColor(b === btn ? '#f0b6ce' : '#e8f5f0')
    })
    this.proceedButton.setVisible(true)
    this.proceedText.setVisible(true)
    this.statusText.setText(`You chose: ${option}. What's next?`)
  }

  private nextStep(): void {
    if (this.currentStep === 'emotion') {
      this.currentStep = 'body'
      this.statusText.setText('Where might they feel it in their body?')
      this.createEmotionButtons(this.scale.width / 2, this.scale.height / 2 + 160)
      this.proceedButton.setVisible(false)
      this.proceedText.setVisible(false)
    } else if (this.currentStep === 'body') {
      this.currentStep = 'needs'
      this.statusText.setText('What might they need right now?')
      this.createEmotionButtons(this.scale.width / 2, this.scale.height / 2 + 160)
      this.proceedButton.setVisible(false)
      this.proceedText.setVisible(false)
    } else if (this.currentStep === 'needs') {
      this.currentStep = 'response'
      this.statusText.setText('What could they do to respond?')
      this.createEmotionButtons(this.scale.width / 2, this.scale.height / 2 + 160)
      this.proceedButton.setVisible(false)
      this.proceedText.setVisible(false)
    } else if (this.currentStep === 'response') {
      this.currentStep = 'complete'
      this.statusText.setText('Thank you for exploring this situation with care.')
      this.emotionButtons.forEach((btn) => btn.destroy())
      this.emotionButtons = []
      this.proceedButton.setVisible(true)
      this.proceedText.setVisible(true)
      this.proceedText.setText('Return to Board')

      emotionExplorerGameState.completeActivity('scenario-' + this.scenario.id)
    }
  }
}