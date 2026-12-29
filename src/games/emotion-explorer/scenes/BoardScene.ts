import { GameObjects, Scene } from 'phaser'
import { emotionExplorerGameState } from '../GameState'
import type { BoardSpace, CopingSkill } from '../types'
import { BOARD_PATH, COPING_SKILLS } from '../data/boardZones'

export class BoardScene extends Scene {
  private boardBg!: GameObjects.Image
  private pathImg!: GameObjects.Image
  private piece!: GameObjects.Image
  private diceImg!: GameObjects.Image
  private diceValueText!: GameObjects.Text
  private rollButton!: GameObjects.Image
  private rollText!: GameObjects.Text
  private statusText!: GameObjects.Text
  private skillPanel!: GameObjects.Container
  private isRolling = false
  private isMoving = false
  private spaceNodes: Map<string, { node: GameObjects.Image; label: GameObjects.Text }> = new Map()
  private currentSpaceIndex = 0

  constructor() {
    super({ key: 'BoardScene' })
  }

  create(): void {
    const { width, height } = this.scale
    const cx = width / 2
    const cy = height / 2

    this.boardBg = this.add.image(cx, cy, 'board-bg')
    this.boardBg.setDisplaySize(width, height)

    this.pathImg = this.add.image(cx, cy, 'board-path')
    this.pathImg.setDisplaySize(width, height)
    this.pathImg.setAlpha(0.6)

    this.drawSpaceNodes(cx, cy)

    const startSpace = BOARD_PATH[0]
    this.piece = this.add.image(0, 0, 'game-piece')
    this.piece.setDepth(10)
    this.positionPieceOnSpace(startSpace)

    this.diceImg = this.add.image(width - 110, height - 110, 'dice-1')
    this.diceImg.setDepth(20)
    this.diceImg.setInteractive({ useHandCursor: true })
    this.diceImg.on('pointerdown', () => this.rollDice())

    this.diceValueText = this.add.text(width - 110, height - 150, 'Roll', {
      fontSize: '16px',
      color: '#2d6a4f',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    this.diceValueText.setOrigin(0.5)

    this.rollButton = this.add.image(width - 110, height - 190, 'button-primary')
    this.rollButton.setDepth(20)
    this.rollButton.setInteractive({ useHandCursor: true })
    this.rollButton.on('pointerdown', () => this.rollDice())

    this.rollText = this.add.text(width - 110, height - 190, 'Roll Dice', {
      fontSize: '18px',
      color: '#ffffff',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    this.rollText.setOrigin(0.5)
    this.rollText.setDepth(21)

    this.statusText = this.add.text(cx, height - 60, 'Welcome to Emotion Explorer! Roll the dice to begin.', {
      fontSize: '16px',
      color: '#2d6a4f',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    this.statusText.setOrigin(0.5)
    this.statusText.setDepth(20)

    this.buildSkillPanel(cx, cy)

    this.updateStatusFromSave()
  }

  private buildSkillPanel(cx: number, cy: number): void {
    this.skillPanel = this.add.container(cx, cy)
    this.skillPanel.setDepth(30)
    this.skillPanel.setVisible(false)

    const panelBg = this.add.rectangle(0, 0, 340, 260, 0xffffff)
    panelBg.setStrokeStyle(4, 0x2d6a4f)
    this.skillPanel.add(panelBg)

    const panelTitle = this.add.text(0, -90, 'New Skill Unlocked!', {
      fontSize: '20px',
      color: '#2d6a4f',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    panelTitle.setOrigin(0.5)
    this.skillPanel.add(panelTitle)

    const panelDesc = this.add.text(0, -40, '', {
      fontSize: '14px',
      color: '#555555',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      align: 'center',
    })
    panelDesc.setOrigin(0.5)
    this.skillPanel.add(panelDesc)

    const panelClose = this.add.image(0, 90, 'button-secondary')
    panelClose.setInteractive({ useHandCursor: true })
    panelClose.on('pointerdown', () => this.hideSkillPanel())
    this.skillPanel.add(panelClose)

    const panelCloseText = this.add.text(0, 90, 'Continue', {
      fontSize: '16px',
      color: '#2d6a4f',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    panelCloseText.setOrigin(0.5)
    this.skillPanel.add(panelCloseText)
  }

  private drawSpaceNodes(cx: number, cy: number): void {
    const { width, height } = this.scale
    const pathPoints: [number, number][] = [
      [0.08, 0.92], [0.18, 0.88], [0.28, 0.84], [0.38, 0.80],
      [0.46, 0.74], [0.54, 0.68], [0.62, 0.62], [0.70, 0.56],
      [0.78, 0.50], [0.86, 0.44], [0.80, 0.38], [0.72, 0.34],
      [0.64, 0.32], [0.56, 0.36], [0.48, 0.42], [0.40, 0.48],
      [0.34, 0.56], [0.42, 0.62], [0.50, 0.68], [0.58, 0.74],
      [0.66, 0.80], [0.74, 0.86], [0.82, 0.92],
    ]

    BOARD_PATH.forEach((space, index) => {
      const [px, py] = pathPoints[index] || [0.5, 0.5]
      const x = cx + (px - 0.5) * (width - 120)
      const y = cy + (py - 0.5) * (height - 120)

      const progress = emotionExplorerGameState.getBoardProgress()
      const isUnlocked = progress.unlockedSpaces.includes(space.id)

      const textureKey = isUnlocked ? `zone-${space.zoneType}` : `zone-${space.zoneType}-locked`
      const node = this.add.image(x, y, textureKey)
      node.setDepth(5)
      node.setInteractive({ useHandCursor: isUnlocked })

      const label = this.add.text(x, y + 45, space.label, {
        fontSize: '11px',
        color: isUnlocked ? '#2d6a4f' : '#8a9a90',
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
        align: 'center',
      })
      label.setOrigin(0.5)
      label.setDepth(6)

      if (isUnlocked) {
        node.on('pointerdown', () => this.onSpaceClick(space))
      }

      this.spaceNodes.set(space.id, { node, label })
    })
  }

  private positionPieceOnSpace(space: BoardSpace): void {
    const node = this.spaceNodes.get(space.id)
    if (node) {
      this.piece.setPosition(node.node.x, node.node.y - 30)
    }
  }

  private rollDice(): void {
    if (this.isRolling || this.isMoving) return

    const nextIndex = Math.min(this.currentSpaceIndex + 1, BOARD_PATH.length - 1)
    if (nextIndex === this.currentSpaceIndex) {
      this.statusText.setText("You're at the end of the path!")
      return
    }

    this.isRolling = true
    this.statusText.setText('Rolling dice...')

    const rollInterval = this.time.addEvent({
      delay: 100,
      repeat: 7,
      callback: () => {
        const face = Phaser.Math.Between(1, 6)
        this.diceImg.setTexture(`dice-${face}`)
      },
      callbackScope: this,
    })

    this.time.delayedCall(900, () => {
      rollInterval.remove()
      const steps = Phaser.Math.Between(1, 3)
      this.diceImg.setTexture(`dice-${steps}`)
      this.diceValueText.setText(`${steps}`)
      this.isRolling = false
      this.movePlayer(steps)
    })
  }

  private movePlayer(steps: number): void {
    if (this.isMoving) return
    this.isMoving = true

    const targetIndex = Math.min(this.currentSpaceIndex + steps, BOARD_PATH.length - 1)
    let currentIndex = this.currentSpaceIndex

    const moveNext = () => {
      if (currentIndex >= targetIndex) {
        this.isMoving = false
        this.currentSpaceIndex = targetIndex
        const targetSpace = BOARD_PATH[targetIndex]
        emotionExplorerGameState.moveToSpace(targetSpace.id, targetSpace.position)
        this.handleSpaceArrival(targetSpace)
        return
      }
      currentIndex++
      this.currentSpaceIndex = currentIndex
      const nextSpace = BOARD_PATH[currentIndex]
      emotionExplorerGameState.moveToSpace(nextSpace.id, nextSpace.position)

      const node = this.spaceNodes.get(nextSpace.id)
      if (node) {
        this.tweens.add({
          targets: this.piece,
          x: node.node.x,
          y: node.node.y - 30,
          duration: 400,
          ease: 'Bounce.easeOut',
          onComplete: () => {
            node.node.setTexture(`zone-${nextSpace.zoneType}`)
            node.node.setInteractive({ useHandCursor: true })
            node.node.on('pointerdown', () => this.onSpaceClick(nextSpace))
            node.label.setColor('#2d6a4f')
            moveNext()
          },
        })
      } else {
        moveNext()
      }
    }

    moveNext()
  }

  private handleSpaceArrival(space: BoardSpace): void {
    const progress = emotionExplorerGameState.getBoardProgress()
    const alreadyCompleted = progress.completedActivities.includes(space.id)

    switch (space.activityType) {
      case 'scenario':
        if (alreadyCompleted) {
          this.statusText.setText(`${space.label} — you've already explored this.`)
        } else {
          this.statusText.setText(`You've reached ${space.label}! Explore the situation.`)
          this.time.delayedCall(800, () => this.startActivity('scenario', space.id))
        }
        break
      case 'body-map':
        if (alreadyCompleted) {
          this.statusText.setText(`${space.label} — you've already explored this.`)
        } else {
          this.statusText.setText(`You've reached ${space.label}! Explore body sensations.`)
          this.time.delayedCall(800, () => this.startActivity('body-map', space.id))
        }
        break
      case 'skill':
        if (alreadyCompleted) {
          this.statusText.setText(`${space.label} — you've already practiced this.`)
        } else {
          this.statusText.setText(`You've reached ${space.label}! Learn a coping skill.`)
          this.time.delayedCall(800, () => this.startActivity('skill', space.id))
        }
        break
      default:
        this.statusText.setText(`You're at ${space.label}. Roll again when ready.`)
    }
  }

  private startActivity(type: 'scenario' | 'body-map' | 'skill', spaceId: string): void {
    switch (type) {
      case 'scenario':
        this.scene.launch('ScenarioActivityScene', { spaceId })
        this.scene.pause()
        break
      case 'body-map':
        this.scene.launch('BodyMapActivityScene', { spaceId })
        this.scene.pause()
        break
      case 'skill':
        const space = BOARD_PATH.find((s) => s.id === spaceId)
        if (space) {
          const skill = this.findSkillForSpace(space)
          if (skill) {
            this.showSkillUnlock(skill)
          } else {
            this.scene.launch('SkillActivityScene', { spaceId })
            this.scene.pause()
          }
        }
        break
    }
  }

  private findSkillForSpace(space: BoardSpace): CopingSkill | undefined {
    const skillMap: Record<string, string> = {
      'calm-breathing': 'paced-breathing',
      'angry-ridge': 'stop-skill',
    }
    const skillId = skillMap[space.id]
    return skillId ? COPING_SKILLS.find((s) => s.id === skillId) : undefined
  }

  private showSkillUnlock(skill: CopingSkill): void {
    const panel = this.skillPanel
    const desc = panel.list[3] as GameObjects.Text
    desc.setText(skill.shortDescription)

    const skillIcon = this.add.image(-100, 0, `skill-card-${skill.category}`)
    skillIcon.setDisplaySize(60, 80)
    panel.add(skillIcon)

    const skillName = this.add.text(0, 20, skill.name, {
      fontSize: '16px',
      color: '#2d6a4f',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    skillName.setOrigin(0.5)
    panel.add(skillName)

    panel.setVisible(true)

    emotionExplorerGameState.collectSkill(skill.id)
    emotionExplorerGameState.completeActivity(skill.id)

    this.statusText.setText(`You collected the ${skill.name} skill!`)
  }

  private hideSkillPanel(): void {
    this.skillPanel.setVisible(false)
    while (this.skillPanel.list.length > 5) {
      const child = this.skillPanel.list.pop()
      if (child) child.destroy()
    }
    this.scene.resume()
  }

  private onSpaceClick(space: BoardSpace): void {
    if (this.isMoving || this.isRolling) return
    this.statusText.setText(`${space.label}: ${space.description}`)
  }

  private updateStatusFromSave(): void {
    const progress = emotionExplorerGameState.getBoardProgress()
    const currentSpace = BOARD_PATH.find((s) => s.id === progress.currentSpaceId)
    if (currentSpace) {
      const node = this.spaceNodes.get(currentSpace.id)
      if (node) {
        this.positionPieceOnSpace(currentSpace)
        this.currentSpaceIndex = BOARD_PATH.findIndex((s) => s.id === currentSpace.id)
      }
    }
    this.statusText.setText(`You're at ${currentSpace?.label || 'Garden of Calm'}. Roll the dice to begin.`)
  }
}