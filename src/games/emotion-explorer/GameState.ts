import type { BoardProgress, CreatureConfig, GameSaveData } from './types'

const STORAGE_KEY = 'emotion-explorer-v1'
const STORAGE_VERSION = 2

const DEFAULT_BOARD_PROGRESS: BoardProgress = {
  currentSpaceId: 'calm-start',
  position: 0,
  collectedTokens: [],
  unlockedSpaces: ['calm-start', 'path-1'],
  completedActivities: [],
}

const DEFAULT_SAVE: GameSaveData = {
  creature: {
    bodyColor: '#2d6a4f',
    bellyColor: '#e8d2b5',
    eyeColor: '#ffffff',
    parts: {
      body: 'round',
      belly: 'oval',
      eyes: 'big',
      mouth: 'smile',
      ears: 'round',
      accessory: 'none',
    },
  },
  unlockedParts: ['round', 'oval', 'big', 'smile', 'round', 'none'],
  collectedEssence: {},
  completedSituations: [],
  journalEntries: [],
  boardProgress: { ...DEFAULT_BOARD_PROGRESS },
  collectedSkills: [],
  completedActivities: [],
  audioEnabled: true,
  version: STORAGE_VERSION,
}

/**
 * Plain TypeScript game state store for Emotion Explorer.
 *
 * This store is intentionally isolated from React and from the existing
 * website game store. It persists progress to localStorage so that a
 * child's creature and unlocks survive page refreshes, with no server
 * integration required at this phase.
 *
 * Accessibility foundation:
 * - No timers or time-based pressure
 * - No punishment or fail states
 * - Progress is always preserved
 * - Audio is optional and togglable
 */
class EmotionExplorerGameState {
  private data: GameSaveData
  private listeners: Array<(data: GameSaveData) => void> = []

  constructor() {
    this.data = this.load()
  }

  private load(): GameSaveData {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<GameSaveData>
        if (parsed.version === STORAGE_VERSION) {
          return { ...DEFAULT_SAVE, ...parsed } as GameSaveData
        }
        // Migrate v1 saves: keep creature/unlocked parts, reset board progress
        if (parsed.version === 1) {
          return {
            ...DEFAULT_SAVE,
            creature: parsed.creature ? { ...DEFAULT_SAVE.creature, ...parsed.creature } : DEFAULT_SAVE.creature,
            unlockedParts: Array.isArray(parsed.unlockedParts) ? parsed.unlockedParts : DEFAULT_SAVE.unlockedParts,
            collectedEssence: parsed.collectedEssence || DEFAULT_SAVE.collectedEssence,
            completedSituations: Array.isArray(parsed.completedSituations) ? parsed.completedSituations : DEFAULT_SAVE.completedSituations,
            audioEnabled: typeof parsed.audioEnabled === 'boolean' ? parsed.audioEnabled : DEFAULT_SAVE.audioEnabled,
          }
        }
      }
    } catch {
      // Corrupted or unreadable storage; fall back to defaults
    }
    return { ...DEFAULT_SAVE }
  }

  private save(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data))
    this.notifyListeners()
  }

  private notifyListeners(): void {
    const snapshot = this.getData()
    this.listeners.forEach((fn) => fn(snapshot))
  }

  /** Returns a deep copy of the current save data. */
  getData(): GameSaveData {
    return {
      ...this.data,
      creature: { ...this.data.creature, parts: { ...this.data.creature.parts } },
      unlockedParts: [...this.data.unlockedParts],
      collectedEssence: { ...this.data.collectedEssence },
      completedSituations: [...this.data.completedSituations],
      journalEntries: [...this.data.journalEntries],
      boardProgress: {
        currentSpaceId: this.data.boardProgress.currentSpaceId,
        position: this.data.boardProgress.position,
        collectedTokens: [...this.data.boardProgress.collectedTokens],
        unlockedSpaces: [...this.data.boardProgress.unlockedSpaces],
        completedActivities: [...this.data.boardProgress.completedActivities],
      },
      collectedSkills: [...this.data.collectedSkills],
      completedActivities: [...this.data.completedActivities],
    }
  }

  /** Returns the current creature configuration. */
  getCreatureConfig(): CreatureConfig {
    return {
      ...this.data.creature,
      parts: { ...this.data.creature.parts },
    }
  }

  /** Updates the creature configuration and persists it. */
  setCreatureConfig(config: CreatureConfig): void {
    this.data.creature = {
      ...this.data.creature,
      ...config,
      parts: { ...this.data.creature.parts, ...config.parts },
    }
    this.save()
  }

  /** Marks a customization part as unlocked and persists it. */
  unlockPart(partId: string): void {
    if (!this.data.unlockedParts.includes(partId)) {
      this.data.unlockedParts.push(partId)
      this.save()
    }
  }

  /** Returns true if the given part id is unlocked. */
  isPartUnlocked(partId: string): boolean {
    return this.data.unlockedParts.includes(partId)
  }

  /** Adds essence for an emotion type and persists it. */
  collectEssence(emotionType: string, amount: number = 1): void {
    this.data.collectedEssence[emotionType] =
      (this.data.collectedEssence[emotionType] || 0) + amount
    this.save()
  }

  /** Returns the collected essence count for an emotion type. */
  getEssenceCount(emotionType: string): number {
    return this.data.collectedEssence[emotionType] || 0
  }

  /** Marks a situation as completed and persists it. */
  completeSituation(situationId: string): void {
    if (!this.data.completedSituations.includes(situationId)) {
      this.data.completedSituations.push(situationId)
      this.save()
    }
  }

  /** Resets all progress to default values and persists it. */
  reset(): void {
    this.data = {
      ...DEFAULT_SAVE,
      // Preserve the current audio preference across resets
      audioEnabled: this.data.audioEnabled,
    }
    this.save()
  }

  /** Returns true if the given situation has been completed. */
  isSituationCompleted(situationId: string): boolean {
    return this.data.completedSituations.includes(situationId)
  }

  /** Returns the current board progress. */
  getBoardProgress(): BoardProgress {
    return {
      currentSpaceId: this.data.boardProgress.currentSpaceId,
      position: this.data.boardProgress.position,
      collectedTokens: [...this.data.boardProgress.collectedTokens],
      unlockedSpaces: [...this.data.boardProgress.unlockedSpaces],
      completedActivities: [...this.data.boardProgress.completedActivities],
    }
  }

  /** Moves the player to a board space and unlocks it. */
  moveToSpace(spaceId: string, position: number): void {
    this.data.boardProgress.currentSpaceId = spaceId
    this.data.boardProgress.position = position
    if (!this.data.boardProgress.unlockedSpaces.includes(spaceId)) {
      this.data.boardProgress.unlockedSpaces.push(spaceId)
    }
    this.save()
  }

  /** Collects a coping skill token. */
  collectSkill(skillId: string): void {
    if (!this.data.collectedSkills.includes(skillId)) {
      this.data.collectedSkills.push(skillId)
      this.data.boardProgress.collectedTokens.push({
        id: `${skillId}-${Date.now()}`,
        skillId,
        earnedAt: new Date().toISOString(),
      })
      this.save()
    }
  }

  /** Returns true if a skill has been collected. */
  hasSkill(skillId: string): boolean {
    return this.data.collectedSkills.includes(skillId)
  }

  /** Marks an activity as completed. */
  completeActivity(activityId: string): void {
    if (!this.data.boardProgress.completedActivities.includes(activityId)) {
      this.data.boardProgress.completedActivities.push(activityId)
      this.save()
    }
  }

  /** Returns true if an activity has been completed. */
  isActivityCompleted(activityId: string): boolean {
    return this.data.boardProgress.completedActivities.includes(activityId)
  }

  /** Enables or disables audio and persists the preference. */
  setAudioEnabled(enabled: boolean): void {
    this.data.audioEnabled = enabled
    this.save()
  }

  /** Returns true if audio is enabled. */
  isAudioEnabled(): boolean {
    return this.data.audioEnabled
  }

  /** Subscribes to save data changes. Returns an unsubscribe function. */
  subscribe(listener: (data: GameSaveData) => void): () => void {
    this.listeners.push(listener)
    return () => {
      this.listeners = this.listeners.filter((fn) => fn !== listener)
    }
  }
}

/** Singleton store instance used by Emotion Explorer scenes. */
export const emotionExplorerGameState = new EmotionExplorerGameState()
