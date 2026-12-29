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
  boardProgress: BoardProgress
  collectedSkills: string[]
  completedActivities: string[]
  /** How many times the path has been walked; later walks bring new cards. */
  laps: number
  version: number
}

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
