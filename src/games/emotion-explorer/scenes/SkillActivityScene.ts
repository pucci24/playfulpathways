import { GameObjects, Scene } from 'phaser'
import { emotionExplorerGameState } from '../GameState'
import type { CopingSkill } from '../types'
import { COPING_SKILLS } from '../data/boardZones'

export class SkillActivityScene extends Scene {
  private skill!: CopingSkill
  private cardBg!: GameObjects.Image
  private titleText!: GameObjects.Text
  private descText!: GameObjects.Text
  private instructionText!: GameObjects.Text
  private proceedButton!: GameObjects.Image
  private proceedText!: GameObjects.Text
  private statusText!: GameObjects.Text
  private breathShape!: GameObjects.Graphics
  private isBreathing = false
  private breathCycle = 0

  constructor() {
    super({ key: 'SkillActivityScene' })
  }

  init(data: { spaceId: string }): void {
    const skillMap: Record<string, string> = {
      'calm-breathing': 'paced-breathing',
      'angry-ridge': 'stop-skill',
    }
    const skillId = skillMap[data.spaceId] || 'paced-breathing'
    this.skill = COPING_SKILLS.find((s) => s.id === skillId) ?? COPING_SKILLS[0]
  }

  create(): void {
    const { width, height } = this.scale
    const cx = width / 2
    const cy = height / 2

    const overlay = this.add.rectangle(0, 0, width, height, 0x000000, 0.5)
    overlay.setOrigin(0)
    overlay.setDepth(10)

    this.cardBg = this.add.image(cx, cy - 30, `skill-card-${this.skill.category}`)
    this.cardBg.setDepth(15)
    this.cardBg.setDisplaySize(260, 340)

    this.titleText = this.add.text(cx, cy - 160, this.skill.name, {
      fontSize: '22px',
      color: '#ffffff',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    this.titleText.setOrigin(0.5)
    this.titleText.setDepth(16)

    this.descText = this.add.text(cx, cy + 20, this.skill.shortDescription, {
      fontSize: '15px',
      color: '#ffffff',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      align: 'center',
      wordWrap: { width: 220 },
    })
    this.descText.setOrigin(0.5)
    this.descText.setDepth(16)

    this.instructionText = this.add.text(cx, cy + 100, '', {
      fontSize: '15px',
      color: '#2d6a4f',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      align: 'center',
      wordWrap: { width: 260 },
    })
    this.instructionText.setOrigin(0.5)
    this.instructionText.setDepth(16)

    this.statusText = this.add.text(cx, cy + 170, '', {
      fontSize: '15px',
      color: '#d67a6b',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      align: 'center',
      wordWrap: { width: 260 },
    })
    this.statusText.setOrigin(0.5)
    this.statusText.setDepth(16)

    this.setupSkillInteraction(cx, cy)

    this.proceedButton = this.add.image(cx, cy + 240, 'button-primary')
    this.proceedButton.setDepth(16)
    this.proceedButton.setVisible(false)
    this.proceedButton.setInteractive({ useHandCursor: true })
    this.proceedButton.on('pointerdown', () => this.completeActivity())

    this.proceedText = this.add.text(cx, cy + 240, 'Continue', {
      fontSize: '16px',
      color: '#ffffff',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    this.proceedText.setOrigin(0.5)
    this.proceedText.setDepth(17)
    this.proceedText.setVisible(false)
  }

  private setupSkillInteraction(cx: number, cy: number): void {
    switch (this.skill.category) {
      case 'breathing':
        this.setupBreathing(cx, cy)
        break
      case 'grounding':
        this.setupGrounding(cx, cy)
        break
      case 'stop':
        this.setupStop(cx, cy)
        break
      default:
        this.instructionText.setText(`Practice: ${this.skill.description}`)
        this.statusText.setText('Take your time. There is no right or wrong way.')
        this.proceedButton.setVisible(true)
        this.proceedText.setVisible(true)
    }
  }

  private setupBreathing(cx: number, cy: number): void {
    this.instructionText.setText('Follow the circle with your breath: inhale as it grows, exhale as it shrinks.')

    this.breathShape = this.add.graphics()
    this.breathShape.setDepth(16)

    this.time.addEvent({
      delay: 100,
      repeat: -1,
      callback: () => {
        if (!this.isBreathing) return
        this.breathCycle = (this.breathCycle + 1) % 200
        const scale = 0.8 + 0.4 * Math.sin((this.breathCycle / 200) * Math.PI)
        this.breathShape.clear()
        this.breathShape.fillStyle(0x6ecb63, 0.6)
        this.breathShape.fillCircle(cx, cy - 60, 40 * scale)
        this.breathShape.fillStyle(0x6ecb63, 0.3)
        this.breathShape.fillCircle(cx, cy - 60, 50 * scale)
      },
      callbackScope: this,
    })

    this.isBreathing = true

    this.add.text(cx, cy - 130, 'Paced Breathing', {
      fontSize: '16px',
      color: '#ffffff',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    }).setOrigin(0.5).setDepth(16)

    this.add.text(cx, cy + 30, 'Breathe in… breathe out…', {
      fontSize: '14px',
      color: '#ffffff',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    }).setOrigin(0.5).setDepth(16)

    this.statusText.setText('Practice for a few breaths, then continue when ready.')
    this.proceedButton.setVisible(true)
    this.proceedText.setVisible(true)
  }

  private setupGrounding(cx: number, cy: number): void {
    this.instructionText.setText('Notice 5 things you can see, 4 you can hear, 3 you can feel, 2 you can smell, 1 you can taste.')

    const senses = [
      { n: 5, label: 'See', color: '#6ecb63' },
      { n: 4, label: 'Hear', color: '#7aa2d6' },
      { n: 3, label: 'Feel', color: '#8a6fb8' },
      { n: 2, label: 'Smell', color: '#f0b6ce' },
      { n: 1, label: 'Taste', color: '#d67a6b' },
    ]

    senses.forEach((sense, i) => {
      const y = cy - 60 + i * 40
      const btn = this.add.text(cx, y, `${sense.n} things you can ${sense.label.toLowerCase()}`, {
        fontSize: '15px',
        color: '#2d6a4f',
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
        backgroundColor: '#ffffff',
        padding: { x: 10, y: 6 },
      })
      btn.setOrigin(0.5)
      btn.setDepth(16)
      btn.setInteractive({ useHandCursor: true })
      btn.on('pointerdown', () => {
        btn.setBackgroundColor('#f0b6ce')
        this.statusText.setText(`Noted: ${sense.label}. Keep going at your own pace.`)
      })
    })

    this.statusText.setText('Explore each sense gently. There is no rush.')
    this.proceedButton.setVisible(true)
    this.proceedText.setVisible(true)
  }

  private setupStop(cx: number, cy: number): void {
    this.instructionText.setText('When something feels overwhelming: S-T-O-P before you react.')

    const steps = [
      { letter: 'S', text: 'Stop — pause before reacting', color: '#d67a6b' },
      { letter: 'T', text: 'Take a step back — breathe', color: '#e8d2b5' },
      { letter: 'O', text: 'Observe — what is happening?', color: '#8fd3a8' },
      { letter: 'P', text: 'Proceed mindfully — choose your response', color: '#6ecb63' },
    ]

    steps.forEach((step, i) => {
      const y = cy - 40 + i * 55
      const btn = this.add.text(cx, y, `${step.letter}. ${step.text}`, {
        fontSize: '16px',
        color: step.color,
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
        backgroundColor: '#ffffff',
        padding: { x: 10, y: 8 },
      })
      btn.setOrigin(0.5)
      btn.setDepth(16)
      btn.setInteractive({ useHandCursor: true })
      btn.on('pointerdown', () => {
        btn.setBackgroundColor('#f0b6ce')
        this.statusText.setText(`Step ${step.letter}: ${step.text}. Practice this when you need it.`)
      })
    })

    this.statusText.setText('Tap each step to learn the STOP sequence.')
    this.proceedButton.setVisible(true)
    this.proceedText.setVisible(true)
  }

  private completeActivity(): void {
    emotionExplorerGameState.collectSkill(this.skill.id)
    emotionExplorerGameState.completeActivity('skill-' + this.skill.id)
    this.scene.stop()
    this.scene.wake('BoardScene')
  }
}