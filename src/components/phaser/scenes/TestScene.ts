import { Scene, GameObjects } from 'phaser'

/**
 * Simple test scene used to verify that Phaser 4.3.0 renders correctly
 * inside the PhaserGameContainer within the React application.
 *
 * This scene is intentionally isolated from the existing website components.
 */
export class TestScene extends Scene {
  constructor() {
    super({ key: 'TestScene' })
  }

  create() {
    const { width, height } = this.scale

    // Background band (forest green, matching the platform palette)
    const background = new GameObjects.Rectangle(this, 0, 0, width, height, 0x2d6a4f)
    background.setOrigin(0)
    this.add.existing(background)

    // Decorative warm-ochre circle (uses Graphics since Phaser 4 has no Circle game object)
    const graphics = this.make.graphics({ add: true })
    graphics.fillStyle(0xa66b28, 1)
    graphics.fillCircle(width / 2, height / 2 - 20, 56)

    // Title text
    const title = new GameObjects.Text(
      this,
      width / 2,
      height / 2 - 95,
      'Phaser 4.3.0 Test Scene',
      {
        fontSize: '26px',
        color: '#ffffff',
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      },
    )
    title.setOrigin(0.5)
    this.add.existing(title)

    // Subtitle text
    const subtitle = new GameObjects.Text(
      this,
      width / 2,
      height / 2 + 120,
      'Therapeutic Gaming Platform',
      {
        fontSize: '17px',
        color: '#e8d2b5',
        fontFamily: "'DM Sans', 'Avenir Next', Avenir, sans-serif",
      },
    )
    subtitle.setOrigin(0.5)
    this.add.existing(subtitle)
  }
}
