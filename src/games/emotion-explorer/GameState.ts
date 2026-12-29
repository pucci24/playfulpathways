import type { BoardProgress, CreatureConfig, GameSaveData } from './types'

const STORAGE_KEY = 'emotion-explorer-v1'
const STORAGE_VERSION = 3

// A function, so every game gets its own copy. Sharing one object meant "start over"
// handed back the same arrays the last game had already filled in.
function freshBoard(): BoardProgress {
  return {
    currentSpaceId: 'calm-start',
    position: 0,
    collectedTokens: [],
    unlockedSpaces: ['calm-start'],
    completedActivities: [],
  }
}

function freshSave(): GameSaveData {
  return {
    creature: {
      bodyColor: '#6fae8c',
      bellyColor: '#f6e8d3',
      eyeColor: '#ffffff',
      parts: { body: 'round', belly: 'oval', eyes: 'big', mouth: 'smile', ears: 'round', accessory: 'none' },
    },
    unlockedParts: ['round', 'oval', 'big', 'smile', 'none'],
    collectedEssence: {},
    completedSituations: [],
    boardProgress: freshBoard(),
    collectedSkills: [],
    completedActivities: [],
    laps: 0,
    version: STORAGE_VERSION,
  }
}

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item) => typeof item === 'string') : []

/**
 * Progress for Emotion Explorer, kept in this browser. There are no timers, no
 * points to lose and no way to fail, so nothing here ever counts down.
 */
class EmotionExplorerGameState {
  private data: GameSaveData = this.load()

  private load(): GameSaveData {
    const fresh = freshSave()
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<GameSaveData> | null
      if (!saved || typeof saved !== 'object') return fresh
      const creature = saved.version === STORAGE_VERSION && saved.creature
        ? { ...fresh.creature, ...saved.creature, parts: { ...fresh.creature.parts, ...saved.creature.parts } }
        : fresh.creature
      return {
        ...fresh,
        creature,
        unlockedParts: [...new Set([...fresh.unlockedParts, ...strings(saved.unlockedParts)])],
        collectedEssence: { ...saved.collectedEssence },
        completedSituations: strings(saved.completedSituations),
        completedActivities: strings(saved.completedActivities),
        collectedSkills: strings(saved.collectedSkills),
        // Older saves could be stuck mid-board, so they start the path again.
        boardProgress: saved.version === STORAGE_VERSION && saved.boardProgress
          ? { ...fresh.boardProgress, ...saved.boardProgress }
          : fresh.boardProgress,
        laps: Number(saved.laps) || 0,
      }
    } catch {
      return fresh // unreadable or blocked storage
    }
  }

  private save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data))
    } catch {
      // Private windows can refuse storage; the game still works until it's closed.
    }
  }

  get laps() { return this.data.laps }
  get position() { return this.data.boardProgress.position }
  get skills() { return [...this.data.collectedSkills] }
  get essence() { return { ...this.data.collectedEssence } }
  get activitiesDone() { return this.data.completedActivities.length }
  get hasStarted() { return this.position > 0 || this.laps > 0 }

  getCreatureConfig(): CreatureConfig {
    return { ...this.data.creature, parts: { ...this.data.creature.parts } }
  }

  setCreatureConfig(config: CreatureConfig): void {
    this.data.creature = { ...config, parts: { ...config.parts } }
    this.save()
  }

  isPartUnlocked(partId: string): boolean {
    return this.data.unlockedParts.includes(partId)
  }

  /** Moves along the board and marks the space as visited. */
  moveToSpace(spaceId: string, position: number): void {
    const board = this.data.boardProgress
    board.currentSpaceId = spaceId
    board.position = position
    if (!board.unlockedSpaces.includes(spaceId)) board.unlockedSpaces.push(spaceId)
    this.save()
  }

  isSpaceVisited(spaceId: string): boolean {
    return this.data.boardProgress.unlockedSpaces.includes(spaceId)
  }

  isSpaceDone(spaceId: string): boolean {
    return this.data.boardProgress.completedActivities.includes(spaceId)
  }

  /**
   * Finishes a space for this walk. Returns the creature part it earned, if any:
   * the first time each activity is finished, the next part in line is unlocked.
   */
  finishSpace(spaceId: string, activityId: string, emotion: string, rewards: string[]): string | null {
    const board = this.data.boardProgress
    if (!board.completedActivities.includes(spaceId)) board.completedActivities.push(spaceId)
    let earned: string | null = null
    if (!this.data.completedActivities.includes(activityId)) {
      this.data.completedActivities.push(activityId)
      this.data.collectedEssence[emotion] = (this.data.collectedEssence[emotion] ?? 0) + 1
      earned = rewards.find((part) => !this.isPartUnlocked(part)) ?? null
      if (earned) this.data.unlockedParts.push(earned)
    }
    this.save()
    return earned
  }

  collectSkill(skillId: string): void {
    if (this.data.collectedSkills.includes(skillId)) return
    this.data.collectedSkills.push(skillId)
    this.save()
  }

  /** Back to the start of the path. Everything collected stays. */
  walkAgain(): void {
    this.data.boardProgress = freshBoard()
    this.data.laps += 1
    this.save()
  }

  reset(): void {
    this.data = freshSave()
    this.save()
  }
}

export const emotionExplorerGameState = new EmotionExplorerGameState()
