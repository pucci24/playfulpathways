import { GameObjects, Scene } from 'phaser'
import { CreatureEntity } from '../creatures/CreatureEntity'
import { emotionExplorerGameState } from '../GameState'
import { CREATURE_PARTS, getPartsByCategory } from '../creatures/creatureConfig'
import type { CreatureConfig, CreaturePartCategory } from '../types'

interface PartButtonData {
  bg: GameObjects.Rectangle
  label: GameObjects.Text
  lock?: GameObjects.Text
}

/**
 * CustomizationScene lets the player customize their creature's appearance.
 *
 * Phase 1 Stage 3 responsibilities:
 * - Show all six customization categories (body, belly, eyes, mouth, ears, accessory)
 * - Display unlocked vs locked parts clearly
 * - Provide a live creature preview that updates when a part is selected
 * - Prevent equipping locked parts
 * - Save only when the player explicitly clicks Save/Equip
 * - Cancel discards all unsaved changes
 * - No timers, no punishment, large touch-friendly controls
 */
export class CustomizationScene extends Scene {
  private creature!: CreatureEntity
  private tempConfig!: CreatureConfig
  private selectedCategory: CreaturePartCategory = 'body'
  private categoryButtons: Map<CreaturePartCategory, GameObjects.Rectangle> = new Map()
  private partButtons: PartButtonData[] = []
  private statusText!: GameObjects.Text

  constructor() {
    super({ key: 'CustomizationScene' })
  }

  create(): void {
    const { width, height } = this.scale
    const cx = width / 2

    // Background band (forest green)
    const bg = new GameObjects.Rectangle(this, 0, 0, width, height, 0x2d6a4f)
    bg.setOrigin(0)
    this.add.existing(bg)

    // Title
    const title = new GameObjects.Text(this, cx, 40, 'Customize Creature', {
      fontSize: '30px',
      color: '#ffffff',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    title.setOrigin(0.5)
    this.add.existing(title)

    // Initialize temporary config from saved state (deep copy)
    const savedConfig = emotionExplorerGameState.getCreatureConfig()
    this.tempConfig = {
      bodyColor: savedConfig.bodyColor,
      bellyColor: savedConfig.bellyColor,
      eyeColor: savedConfig.eyeColor,
      parts: { ...savedConfig.parts },
    }

    // Creature preview (live, updates as parts are selected)
    this.creature = new CreatureEntity(this, this.tempConfig)
    this.creature.setPosition(cx, 170)
    this.creature.setEmotion('happy')

    // Category selector row
    const categories: CreaturePartCategory[] = [
      'body', 'belly', 'eyes', 'mouth', 'ears', 'accessory',
    ]
    const categoryY = 310
    const categoryGap = 105
    const categoryStartX = cx - ((categories.length - 1) * categoryGap) / 2

    categories.forEach((cat, i) => {
      const x = categoryStartX + i * categoryGap
      const isSelected = this.selectedCategory === cat
      const btn = new GameObjects.Rectangle(this, x, categoryY, 100, 52, isSelected ? 0xe8d2b5 : 0x4a5a50)
      btn.setOrigin(0.5)
      btn.setAlpha(0.9)
      btn.setInteractive({ useHandCursor: true })
      btn.on('pointerdown', () => {
        this.selectedCategory = cat
        this.updateCategoryButtons()
        this.renderParts()
      })
      this.add.existing(btn)

      const label = new GameObjects.Text(this, x, categoryY, cat.charAt(0).toUpperCase() + cat.slice(1), {
        fontSize: '15px',
        color: '#2d6a4f',
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      })
      label.setOrigin(0.5)
      this.add.existing(label)

      this.categoryButtons.set(cat, btn)
    })

    // Parts grid (rendered below categories)
    this.renderParts()

    // Save / Equip button
    const saveBtn = new GameObjects.Rectangle(this, cx - 150, height - 75, 240, 56, 0xa66b28)
    saveBtn.setOrigin(0.5)
    saveBtn.setAlpha(0.9)
    saveBtn.setInteractive({ useHandCursor: true })
    saveBtn.on('pointerdown', () => {
      emotionExplorerGameState.setCreatureConfig(this.tempConfig)
      this.scene.stop()
      this.scene.start('TitleScene')
    })
    this.add.existing(saveBtn)

    const saveText = new GameObjects.Text(this, cx - 150, height - 75, 'Save', {
      fontSize: '19px',
      color: '#ffffff',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    saveText.setOrigin(0.5)
    this.add.existing(saveText)

    // Cancel button
    const cancelBtn = new GameObjects.Rectangle(this, cx + 150, height - 75, 240, 56, 0x4a5a50)
    cancelBtn.setOrigin(0.5)
    cancelBtn.setAlpha(0.9)
    cancelBtn.setInteractive({ useHandCursor: true })
    cancelBtn.on('pointerdown', () => {
      this.scene.stop()
      this.scene.start('TitleScene')
    })
    this.add.existing(cancelBtn)

    const cancelText = new GameObjects.Text(this, cx + 150, height - 75, 'Cancel', {
      fontSize: '19px',
      color: '#ffffff',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    cancelText.setOrigin(0.5)
    this.add.existing(cancelText)

    // Status text
    this.statusText = new GameObjects.Text(this, cx, height - 130, 'Select a part to preview it on your creature', {
      fontSize: '15px',
      color: '#a8c4b0',
      fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
    })
    this.statusText.setOrigin(0.5)
    this.add.existing(this.statusText)

    // Keyboard: Escape cancels (discards changes)
    this.input.keyboard?.on('keydown-ESC', () => {
      this.scene.stop()
      this.scene.start('TitleScene')
    })
  }

  /** Refresh category button highlighting. */
  private updateCategoryButtons(): void {
    this.categoryButtons.forEach((btn, cat) => {
      const isSelected = this.selectedCategory === cat
      btn.fillColor = isSelected ? 0xe8d2b5 : 0x4a5a50
    })
  }

  /** Render part options for the currently selected category. */
  private renderParts(): void {
    // Clear existing part buttons
    this.partButtons.forEach(({ bg, label, lock }) => {
      this.children.remove(bg, true)
      this.children.remove(label, true)
      if (lock) this.children.remove(lock, true)
    })
    this.partButtons = []

    const parts = getPartsByCategory(this.selectedCategory)
    const { width } = this.scale
    const cx = width / 2
    const partsStartY = 410
    const partGap = 85
    const visibleCols = Math.min(parts.length, 3)
    const partStartX = cx - ((visibleCols - 1) * 180) / 2

    parts.forEach((partDef, i) => {
      const row = Math.floor(i / 3)
      const col = i % 3
      const x = partStartX + col * 180
      const y = partsStartY + row * partGap

      const isUnlocked = emotionExplorerGameState.isPartUnlocked(partDef.id)
      const isSelected = this.tempConfig.parts[this.selectedCategory] === partDef.id

      const bgColor = isSelected ? 0xa66b28 : isUnlocked ? 0xe8d2b5 : 0x4a5a50
      const textColor = isUnlocked ? '#2d6a4f' : '#8a9a90'

      const bg = new GameObjects.Rectangle(this, x, y, 150, 70, bgColor)
      bg.setOrigin(0.5)
      bg.setAlpha(0.9)

      if (isUnlocked) {
        bg.setInteractive({ useHandCursor: true })
        bg.on('pointerdown', () => {
          this.selectPart(partDef)
        })
      }
      this.add.existing(bg)

      const label = new GameObjects.Text(this, x, y - 6, partDef.label, {
        fontSize: '13px',
        color: textColor,
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      })
      label.setOrigin(0.5)
      this.add.existing(label)

      let lock: GameObjects.Text | undefined
      if (!isUnlocked) {
        lock = new GameObjects.Text(this, x, y + 18, '🔒', { fontSize: '18px' })
        lock.setOrigin(0.5)
        this.add.existing(lock)
      }

      this.partButtons.push({ bg, label, lock })
    })
  }

  /** Select a part: update temp config, refresh preview, re-render parts. */
  private selectPart(partDef: typeof CREATURE_PARTS[number]): void {
    // Only allow selecting unlocked parts
    if (!emotionExplorerGameState.isPartUnlocked(partDef.id)) {
      return
    }

    // Update temporary config (not saved yet)
    this.tempConfig.parts[this.selectedCategory] = partDef.id

    // Apply part tint to relevant color field for live preview
    if (partDef.tint !== undefined) {
      const hex = partDef.tint.toString(16).padStart(6, '0')
      const colorStr = `#${hex}`
      if (this.selectedCategory === 'body') {
        this.tempConfig.bodyColor = colorStr
      } else if (this.selectedCategory === 'belly') {
        this.tempConfig.bellyColor = colorStr
      } else if (this.selectedCategory === 'eyes') {
        this.tempConfig.eyeColor = colorStr
      }
    }

    // Update live creature preview
    this.creature.applyConfig(this.tempConfig)

    // Re-render to update selection highlighting
    this.renderParts()

    this.statusText.setText(`Selected: ${partDef.label}`)
  }

  /** Called automatically by Phaser when the scene shuts down. */
  shutdown(): void {
    // Clean up creature preview
    if (this.creature) {
      this.creature.destroy()
    }
  }
}
