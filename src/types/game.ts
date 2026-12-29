export const THERAPEUTIC_MODALITIES = [
  'CBT',
  'DBT',
  'ACT',
  'Play Therapy',
  'Mindfulness',
  'Motivational Interviewing',
  'Narrative Therapy',
  'Solution-Focused Therapy',
  'Social-Emotional Learning',
  'Psychoeducation',
  'Trauma-Informed Interventions',
  'Art-based intervention',
  'Play-based intervention',
] as const

export const THERAPEUTIC_GOALS = [
  'Emotional identification',
  'Emotional regulation',
  'Anxiety management',
  'Depression',
  'Self-esteem',
  'Coping skills',
  'Distress tolerance',
  'Impulse control',
  'Communication',
  'Social skills',
  'Problem-solving',
  'Boundaries',
  'Grief and loss',
  'Anger management',
  'Resilience',
  'Emotional expression',
  'Emotional awareness',
  'Self-expression',
  'Relaxation',
  'Creativity',
] as const

export const AGE_GROUPS = [
  'Early childhood (3–5)',
  'Children (6–8)',
  'Preteens (9–12)',
  'Adolescents (13–17)',
  'Young adults (18–24)',
  'Adults (25+)',
] as const

export const GAME_STATUSES = [
  { value: 'draft', label: 'Draft' },
  { value: 'pending-review', label: 'Pending Review' },
  { value: 'approved', label: 'Approved' },
  { value: 'archived', label: 'Archived' },
] as const

export const GAME_FORMATS = ['Individual', 'Group'] as const
export const DIFFICULTY_LEVELS = [
  'Gentle start',
  'Growing challenge',
  'Deep dive',
] as const
export const PLAY_MODES = ['Therapist-guided', 'Independent play'] as const
export const PREVIEW_TYPES = [
  'weather-check-in',
  'thought-path',
  'values-garden',
  'creative-drawing',
  'feelings-monster',
  'emotion-explorer',
] as const
export const GAME_CATEGORIES = [
  'Getting to know you',
  'Feelings and mood',
  'Thoughts',
  'Worries and bravery',
  'Anger and big feelings',
  'Calm and coping',
  'Friends and relationships',
  'Changes and loss',
  'Safety and support',
  'Strengths and values',
  'Play',
  'Therapeutic Activities',
  'Creative and Art-Based Games',
] as const
export const GAME_EXPERIENCES = [
  'kite',
  'emotion-explorer',
  // Older records; these two now live in Kite.
  'drawing-studio',
  'feelings-monster',
] as const

export type TherapeuticModality = (typeof THERAPEUTIC_MODALITIES)[number]
export type TherapeuticGoal = (typeof THERAPEUTIC_GOALS)[number]
export type AgeGroup = (typeof AGE_GROUPS)[number]
export type GameFormat = (typeof GAME_FORMATS)[number]
export type Difficulty = (typeof DIFFICULTY_LEVELS)[number]
export type PlayMode = (typeof PLAY_MODES)[number]
export type GameStatus = 'draft' | 'pending-review' | 'approved' | 'archived'
export type PreviewType = (typeof PREVIEW_TYPES)[number]
export type GameCategory = (typeof GAME_CATEGORIES)[number]
export type GameExperience = (typeof GAME_EXPERIENCES)[number]
export const GAME_STATUS_LABELS: Record<GameStatus, string> = {
  draft: 'Draft',
  'pending-review': 'Pending Review',
  approved: 'Approved',
  archived: 'Archived',
}

export function getAllowedStatusTransitions(
  status: GameStatus,
): GameStatus[] {
  switch (status) {
    case 'draft':
      return ['pending-review', 'archived']
    case 'pending-review':
      return ['draft', 'approved', 'archived']
    case 'approved':
      return ['draft', 'archived']
    case 'archived':
      return ['draft']
  }
}

export interface TherapeuticGame {
  id: string
  title: string
  shortDescription: string
  description: string
  modalities: TherapeuticModality[]
  goals: TherapeuticGoal[]
  ageGroups: AgeGroup[]
  durationMinutes: number
  formats: GameFormat[]
  difficulty: Difficulty
  playMode: PlayMode
  skills: string[]
  therapistInstructions: string[]
  clientInstructions: string
  thumbnailLabel: string
  activityContent: string
  previewType: PreviewType
  category?: GameCategory
  experience?: GameExperience
  /** The Kite activity this opens. */
  kiteId?: string
  kind?: string
  emoji?: string
  accent?: string
  approach?: string
  /** Exact ages, like 4–17. The age groups above are what the filters use. */
  ages?: string
  /** What the activity is called for other age groups. */
  otherTitles?: string[]
  /** What's on the page, in order. */
  contents?: string[]
  status: GameStatus
  createdAt: string
  lastUpdated: string
}

export function getApprovedGames(
  allGames: readonly TherapeuticGame[],
): TherapeuticGame[] {
  return allGames.filter((game) => game.status === 'approved')
}
