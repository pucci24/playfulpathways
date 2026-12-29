import { Scene } from 'phaser'
import {
  generatePlaceholderTextures,
  addGamePieceTexture,
  addDiceTextures,
  addSkillCardTextures,
  addScenarioCardTexture,
  addBodyOutlineTexture,
  addSensationZoneTextures,
  addTokenBadgeTexture,
  addButtonTextures,
} from '../utils/textureGenerator'
import { BoardScene } from './BoardScene'
import { ScenarioActivityScene } from './ScenarioActivityScene'
import { BodyMapActivityScene } from './BodyMapActivityScene'
import { SkillActivityScene } from './SkillActivityScene'

/**
 * BootScene initializes Phaser systems, generates placeholder textures,
 * registers game scenes, and hands off to BoardScene.
 *
 * It has no external asset dependencies, keeping the game isolated
 * and runnable immediately. Real texture atlases can be loaded here
 * in later phases without changing downstream scene code.
 */
export class BootScene extends Scene {
  constructor() {
    super({ key: 'BootScene' })
  }

  preload(): void {
    generatePlaceholderTextures(this)
    addGamePieceTexture(this)
    addDiceTextures(this)
    addSkillCardTextures(this)
    addScenarioCardTexture(this)
    addBodyOutlineTexture(this)
    addSensationZoneTextures(this)
    addTokenBadgeTexture(this)
    addButtonTextures(this)
  }

  create(): void {
    this.scene.add('BoardScene', BoardScene, false)
    this.scene.add('ScenarioActivityScene', ScenarioActivityScene, false)
    this.scene.add('BodyMapActivityScene', BodyMapActivityScene, false)
    this.scene.add('SkillActivityScene', SkillActivityScene, false)
    this.scene.start('BoardScene')
  }
}
