import { GameObjects, Scene } from 'phaser'
import { CreatureEntity } from '../creatures/CreatureEntity'
import { emotionExplorerGameState } from '../GameState'

const SITUATION_ID = 'calm-1'
const ESSENCE_TYPE = 'calm'
const REWARD_PART_ID = 'patch'

interface ResponseChoice {
  label: string
  feedback: string
}

const RESPONSES: ResponseChoice[] = [
  {
    label: "Sit quietly with them and just be there.",
    feedback: "Sometimes the kindest thing is to simply be present together.",
  },
  {
    label: "Ask if they'd like to talk about what's on their mind.",
    feedback: "Giving someone space to share when they're ready is a gentle gift.",
  },
  {
    label: "Offer to do something calm together, like watching the clouds.",
    feedback: "Doing something peaceful side by side can help both of you feel steady.",
  },
]

/**
 * SituationScene presents a therapeutic vignette with supportive response choices.
 *
 * Phase 1 Stage 2 responsibilities:
 * - Show an age-appropriate, calming scenario
 * - Offer three supportive responses (no wrong answers, no judgment)
 * - Grant calm essence and unlock the patch part only once per situation
 * - Prevent duplicate rewards on replay
 * - Return to CalmZoneScene when complete
 * - No timers, no punishment, simple pointer/keyboard controls
 */
export class SituationScene extends Scene {
  private creature!: CreatureEntity
  private statusText!: GameObjects.Text
  private rewardText: GameObjects.Text | null = null

  constructor() {
    super({ key: 'SituationScene' })
  }

  create(): void {
    const { width, height } = this.scale
    const cx = width / 2
    const cy = height / 2

    const alreadyCompleted = emotionExplorerGameState.isSituationCompleted(SITUATION_ID)

    const bg = new GameObjects.Rectangle(this, 0, 0, width, height, 0x6ecb63)
    bg.setOrigin(0)
    this.add.existing(bg)

    const sun = this.add.circle(width - 100, 100, 60, 0xa66b28)
    sun.setAlpha(0.25)

    const title = new GameObjects.Text(this, cx, 50, 'A Quiet Moment', {
      fontSize: '30px',
      color: '#ffffff',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    title.setOrigin(0.5)
    this.add.existing(title)

    const savedConfig = emotionExplorerGameState.getCreatureConfig()
    this.creature = new CreatureEntity(this, savedConfig)
    this.creature.setPosition(cx, cy - 130)
    this.creature.setEmotion('calm')

    if (alreadyCompleted) {
      const summary = new GameObjects.Text(
        this,
        cx,
        cy - 20,
        'You already explored this peaceful place.',
        {
          fontSize: '17px',
          color: '#ffffff',
          fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
        },
      )
      summary.setOrigin(0.5)
      this.add.existing(summary)

      this.makeButton(cx, cy + 70, 'Return to Garden', () => {
        this.scene.stop()
        this.scene.start('CalmZoneScene')
      })

      this.statusText = new GameObjects.Text(this, cx, height - 60, '', {
        fontSize: '15px',
        color: '#a8c4b0',
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      })
      this.statusText.setOrigin(0.5)
      this.add.existing(this.statusText)

      this.input.keyboard?.on('keydown-ENTER', () => {
        this.scene.stop()
        this.scene.start('CalmZoneScene')
      })
      return
    }

    const scenario = new GameObjects.Text(
      this,
      cx,
      cy - 95,
      "You notice a friend sitting quietly under a tree, looking thoughtful.",
      {
        fontSize: '18px',
        color: '#ffffff',
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
        align: 'center',
      },
    )
    scenario.setOrigin(0.5)
    scenario.setLineSpacing(10)
    this.add.existing(scenario)

    this.statusText = new GameObjects.Text(this, cx, cy + 10, '', {
      fontSize: '17px',
      color: '#e8d2b5',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    this.statusText.setOrigin(0.5)
    this.add.existing(this.statusText)

    this.rewardText = new GameObjects.Text(this, cx, cy + 45, '', {
      fontSize: '16px',
      color: '#f0b6ce',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    this.rewardText.setOrigin(0.5)
    this.add.existing(this.rewardText)

    const buttonY = cy + 110
    const gap = 85

    RESPONSES.forEach((response, index) => {
      const y = buttonY + (index - 1) * gap
      const btn = new GameObjects.Rectangle(this, cx, y, 420, 52, 0xe8d2b5)
      btn.setOrigin(0.5)
      btn.setAlpha(0.9)
      btn.setInteractive({ useHandCursor: true })
      btn.on('pointerover', () => btn.setAlpha(1))
      btn.on('pointerout', () => btn.setAlpha(0.9))
      btn.on('pointerdown', () => {
        this.handleChoice(response)
      })
      this.add.existing(btn)

      const text = new GameObjects.Text(this, cx, y, response.label, {
        fontSize: '16px',
        color: '#2d6a4f',
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
        align: 'center',
      })
      text.setOrigin(0.5)
      text.setLineSpacing(8)
      this.add.existing(text)
    })

    this.input.keyboard?.on('keydown-ONE', () => this.handleChoice(RESPONSES[0]))
    this.input.keyboard?.on('keydown-TWO', () => this.handleChoice(RESPONSES[1]))
    this.input.keyboard?.on('keydown-THREE', () => this.handleChoice(RESPONSES[2]))
  }

  private handleChoice(response: { label: string; feedback: string }): void {
    this.statusText.setText(response.feedback)
    this.creature.setEmotion('happy')

    const alreadyCompleted = emotionExplorerGameState.isSituationCompleted(SITUATION_ID)
    if (!alreadyCompleted) {
      emotionExplorerGameState.completeSituation(SITUATION_ID)
      emotionExplorerGameState.collectEssence(ESSENCE_TYPE, 1)
      emotionExplorerGameState.unlockPart(REWARD_PART_ID)

      this.rewardText?.setText(
        'You collected 1 calm essence! You unlocked the Patch Belly!',
      )
    }

    this.showContinueButton()
  }

  private showContinueButton(): void {
    const { width, height } = this.scale
    const cx = width / 2
    const cy = height / 2

    const continueBtn = new GameObjects.Rectangle(this, cx, cy + 200, 260, 52, 0xa66b28)
    continueBtn.setOrigin(0.5)
    continueBtn.setAlpha(0.9)
    continueBtn.setInteractive({ useHandCursor: true })
    continueBtn.on('pointerover', () => continueBtn.setAlpha(1))
    continueBtn.on('pointerout', () => continueBtn.setAlpha(0.9))
    continueBtn.on('pointerdown', () => {
      this.scene.stop()
      this.scene.start('CalmZoneScene')
    })
    this.add.existing(continueBtn)

    const continueText = new GameObjects.Text(this, cx, cy + 200, 'Continue', {
      fontSize: '18px',
      color: '#ffffff',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    continueText.setOrigin(0.5)
    this.add.existing(continueText)

    this.input.keyboard?.on('keydown-ENTER', () => {
      this.scene.stop()
      this.scene.start('CalmZoneScene')
    })
  }

  private makeButton(
    cx: number,
    y: number,
    label: string,
    onClick: () => void,
  ): void {
    const btn = new GameObjects.Rectangle(this, cx, y, 260, 52, 0xe8d2b5)
    btn.setOrigin(0.5)
    btn.setAlpha(0.9)
    btn.setInteractive({ useHandCursor: true })
    btn.on('pointerover', () => btn.setAlpha(1))
    btn.on('pointerout', () => btn.setAlpha(0.9))
    btn.on('pointerdown', onClick)
    this.add.existing(btn)

    const text = new GameObjects.Text(this, cx, y, label, {
      fontSize: '18px',
      color: '#2d6a4f',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    text.setOrigin(0.5)
    this.add.existing(text)
  }
}
