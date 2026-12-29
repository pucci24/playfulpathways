/** Emotional states the creature can express. */
export type EmotionType =
  | 'neutral'
  | 'happy'
  | 'sad'
  | 'scared'
  | 'angry'
  | 'excited'
  | 'shy'
  | 'calm'

/** Categories of customizable creature parts. */
export type CreaturePartCategory =
  | 'body'
  | 'belly'
  | 'eyes'
  | 'mouth'
  | 'ears'
  | 'accessory'

/** Definition of a single customizable creature part. */
export interface CreaturePartDefinition {
  id: string
  category: CreaturePartCategory
  label: string
  textureKey: string
  frame?: string | number
  tint?: number
  unlocked: boolean
  default?: boolean
}

/** Current creature configuration saved to persistent progress. */
export interface CreatureConfig {
  bodyColor: string
  bellyColor: string
  eyeColor: string
  parts: Record<string, string>
}

/** Persistent save data for Emotion Explorer (board game). */
export interface GameSaveData {
  creature: CreatureConfig
  unlockedParts: string[]
  collectedEssence: Record<string, number>
  completedSituations: string[]
  journalEntries: string[]
  boardProgress: BoardProgress
  collectedSkills: string[]
  completedActivities: string[]
  audioEnabled: boolean
  version: number
}

/** Optional Phaser game configuration overrides. */
export interface PhaserGameConfig {
  width?: number | string
  height?: number | string
  backgroundColor?: number
  audioEnabled?: boolean
}

/**
 * Game mode for Emotion Explorer.
 * Controls presentation and behavior only; not authorization.
 */
export type GameMode = 'therapist' | 'child' | 'independent'

/** Distinct emotion zones on the game board. */
export type EmotionZoneType =
  | 'calm'
  | 'happy'
  | 'sad'
  | 'scared'
  | 'angry'
  | 'excited'
  | 'shy'

/** A single space on the winding board path. */
export interface BoardSpace {
  id: string
  position: number
  zoneType: EmotionZoneType
  label: string
  description: string
  activityType: 'none' | 'scenario' | 'body-map' | 'skill'
  color: number
  unlocked: boolean
}

/** A DBT-informed coping skill the child can collect. */
export interface CopingSkill {
  id: string
  name: string
  description: string
  shortDescription: string
  category: 'stop' | 'breathing' | 'grounding' | 'self-soothing' | 'opposite-action' | 'ask-for-help'
  iconLabel: string
  color: number
  unlocked: boolean
  learnedAt?: string
}

/** A relatable everyday scenario for therapeutic exploration. */
export interface ScenarioCard {
  id: string
  title: string
  situation: string
  illustrationLabel: string
  emotionOptions: string[]
  bodySensationOptions: string[]
  needsOptions: string[]
  responseOptions: string[]
  color: number
}

/** A collectible token earned by completing activities. */
export interface CollectedToken {
  id: string
  skillId: string
  earnedAt: string
}

/** Player's position and progress on the board. */
export interface BoardProgress {
  currentSpaceId: string
  position: number
  collectedTokens: CollectedToken[]
  unlockedSpaces: string[]
  completedActivities: string[]
}
