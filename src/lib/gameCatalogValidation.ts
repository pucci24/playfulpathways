import {
  AGE_GROUPS,
  DIFFICULTY_LEVELS,
  GAME_CATEGORIES,
  GAME_EXPERIENCES,
  GAME_STATUSES,
  GAME_FORMATS,
  PLAY_MODES,
  PREVIEW_TYPES,
  THERAPEUTIC_GOALS,
  THERAPEUTIC_MODALITIES,
  type TherapeuticGame,
} from '../types/game'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function valuesAreAllowed<T extends string>(
  value: unknown,
  allowed: readonly T[],
  requireOne = false,
): value is T[] {
  return (
    Array.isArray(value) &&
    (!requireOne || value.length > 0) &&
    value.every(
      (item) =>
        typeof item === 'string' &&
        allowed.some((allowedValue) => allowedValue === item),
    )
  )
}

function isAllowedValue(value: unknown, allowed: readonly string[]) {
  return (
    typeof value === 'string' &&
    allowed.some((allowedValue) => allowedValue === value)
  )
}

export function getTherapeuticGameValidationIssues(value: unknown): string[] {
  if (!isRecord(value)) return ['Game record must be a JSON object.']

  const issues: string[] = []
  const requiredTextFields = [
    'id',
    'title',
    'shortDescription',
    'description',
    'clientInstructions',
    'thumbnailLabel',
    'activityContent',
    'createdAt',
    'lastUpdated',
  ]

  for (const field of requiredTextFields) {
    if (typeof value[field] !== 'string') {
      issues.push(`Missing or invalid required field: ${field}.`)
    }
  }

  if (
    typeof value.durationMinutes !== 'number' ||
    !Number.isFinite(value.durationMinutes) ||
    value.durationMinutes <= 0
  ) {
    issues.push('durationMinutes must be a positive finite number.')
  }
  if (!GAME_STATUSES.some((status) => status.value === value.status)) {
    issues.push('status must be draft, pending-review, approved, or archived.')
  }
  if (!isAllowedValue(value.previewType, PREVIEW_TYPES)) {
    issues.push('previewType is not a supported value.')
  }
  if (
    value.category !== undefined &&
    !isAllowedValue(value.category, GAME_CATEGORIES)
  ) {
    issues.push('category is not a supported value.')
  }
  if (
    value.experience !== undefined &&
    !isAllowedValue(value.experience, GAME_EXPERIENCES)
  ) {
    issues.push('experience is not a supported value.')
  }
  if (
    !valuesAreAllowed(value.modalities, THERAPEUTIC_MODALITIES)
  ) {
    issues.push('modalities must be an array of supported values.')
  }
  if (!valuesAreAllowed(value.goals, THERAPEUTIC_GOALS)) {
    issues.push('goals must be an array of supported values.')
  }
  if (!valuesAreAllowed(value.ageGroups, AGE_GROUPS)) {
    issues.push('ageGroups must be an array of supported values.')
  }
  if (!valuesAreAllowed(value.formats, GAME_FORMATS, true)) {
    issues.push('formats must contain at least one supported value.')
  }
  if (!isAllowedValue(value.difficulty, DIFFICULTY_LEVELS)) {
    issues.push('difficulty is not a supported value.')
  }
  if (!isAllowedValue(value.playMode, PLAY_MODES)) {
    issues.push('playMode is not a supported value.')
  }
  if (!isStringArray(value.skills)) {
    issues.push('skills must be an array of strings.')
  }
  if (!isStringArray(value.therapistInstructions)) {
    issues.push('therapistInstructions must be an array of strings.')
  }

  return issues
}

export function isTherapeuticGame(value: unknown): value is TherapeuticGame {
  return getTherapeuticGameValidationIssues(value).length === 0
}
