import {
  getTherapeuticGameValidationIssues,
  isTherapeuticGame,
} from './gameCatalogValidation'
import type { TherapeuticGame } from '../types/game'

export const GAME_CATALOG_BACKUP_FORMAT = 'playful-pathways-game-catalog'
export const GAME_CATALOG_BACKUP_VERSION = 1

export interface GameCatalogBackup {
  format: typeof GAME_CATALOG_BACKUP_FORMAT
  version: typeof GAME_CATALOG_BACKUP_VERSION
  exportedAt: string
  sourceOrigin: string
  sourceStorageKey: string
  gameCount: number
  games: TherapeuticGame[]
}

export interface CatalogBackupPreview {
  files: string[]
  validGameCount: number
  newGames: TherapeuticGame[]
  exactDuplicates: string[]
  existingMatches: string[]
  conflicts: string[]
  issues: string[]
  warnings: string[]
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize)
  if (typeof value !== 'object' || value === null) return value
  return Object.fromEntries(
    Object.entries(value)
      .sort(([first], [second]) => first.localeCompare(second))
      .map(([key, item]) => [key, canonicalize(item)]),
  )
}

function areRecordsEqual(first: unknown, second: unknown) {
  return JSON.stringify(canonicalize(first)) === JSON.stringify(canonicalize(second))
}

function extractGames(
  parsed: unknown,
  fileName: string,
): { games: unknown[]; issues: string[]; warnings: string[] } {
  const issues: string[] = []
  if (Array.isArray(parsed)) {
    return {
      games: parsed,
      issues: [],
      warnings: [
        `${fileName} is a legacy JSON array; its records will be validated.`,
      ],
    }
  }
  if (typeof parsed !== 'object' || parsed === null) {
    return {
      games: [],
      issues: [`${fileName} must contain a JSON object or array.`],
      warnings: [],
    }
  }

  const record = parsed as Record<string, unknown>
  if (record.format !== GAME_CATALOG_BACKUP_FORMAT) {
    return {
      games: [],
      issues: [`${fileName} has an unrecognized backup format.`],
      warnings: [],
    }
  }
  if (record.version !== GAME_CATALOG_BACKUP_VERSION) {
    return {
      games: [],
      issues: [`${fileName} uses an unsupported backup version.`],
      warnings: [],
    }
  }
  for (const field of ['exportedAt', 'sourceOrigin', 'sourceStorageKey']) {
    if (typeof record[field] !== 'string' || record[field].length === 0) {
      issues.push(`${fileName} is missing valid backup metadata: ${field}.`)
    }
  }
  if (!Array.isArray(record.games)) {
    return {
      games: [],
      issues: [...issues, `${fileName} is missing its games array.`],
      warnings: [],
    }
  }
  if (!Number.isInteger(record.gameCount) || record.gameCount !== record.games.length) {
    issues.push(
      `${fileName} reports ${String(record.gameCount)} games but contains ${record.games.length}.`,
    )
  }
  return { games: record.games, issues, warnings: [] }
}

export function downloadGameCatalogBackup(
  games: TherapeuticGame[],
  sourceStorageKey: string,
) {
  const backup: GameCatalogBackup = {
    format: GAME_CATALOG_BACKUP_FORMAT,
    version: GAME_CATALOG_BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    sourceOrigin: window.location.origin,
    sourceStorageKey,
    gameCount: games.length,
    games,
  }
  const file = new Blob([JSON.stringify(backup, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = `playful-pathways-games-${new Date()
    .toISOString()
    .replaceAll(':', '-')}.json`
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}

export async function previewGameCatalogBackups(
  files: File[],
  existingGames: TherapeuticGame[],
): Promise<CatalogBackupPreview> {
  const issues: string[] = []
  const warnings: string[] = []
  const candidates: TherapeuticGame[] = []

  for (const file of files) {
    let parsed: unknown
    try {
      parsed = JSON.parse(await file.text())
    } catch (error) {
      issues.push(
        `${file.name} is not valid JSON: ${
          error instanceof Error ? error.message : 'could not parse file'
        }`,
      )
      continue
    }

    const extracted = extractGames(parsed, file.name)
    issues.push(...extracted.issues)
    warnings.push(...extracted.warnings)
    extracted.games.forEach((game, index) => {
      const gameIssues = getTherapeuticGameValidationIssues(game)
      if (gameIssues.length > 0) {
        const recordId =
          typeof game === 'object' && game !== null && 'id' in game
            ? String(game.id)
            : `record ${index + 1}`
        issues.push(
          `${file.name}, ${recordId}: ${gameIssues.join(' ')}`,
        )
        return
      }
      if (isTherapeuticGame(game)) candidates.push(game)
    })
  }

  const byId = new Map<string, TherapeuticGame[]>()
  for (const game of candidates) {
    const existing = byId.get(game.id) ?? []
    existing.push(game)
    byId.set(game.id, existing)
  }

  const existingById = new Map(existingGames.map((game) => [game.id, game]))
  const exactDuplicates: string[] = []
  const existingMatches: string[] = []
  const conflicts: string[] = []
  const newGames: TherapeuticGame[] = []

  for (const [id, records] of byId) {
    const canonical = records[0]
    if (records.length > 1) {
      if (records.every((record) => areRecordsEqual(record, canonical))) {
        exactDuplicates.push(
          `${id} appears ${records.length} times with identical data; it will be counted once.`,
        )
      } else {
        conflicts.push(
          `${id} appears with different data across the selected files. Review and resolve this ID before importing.`,
        )
        continue
      }
    }

    const existing = existingById.get(id)
    if (existing) {
      if (areRecordsEqual(existing, canonical)) {
        existingMatches.push(`${id} already exists with identical data.`)
      } else {
        conflicts.push(
          `${id} already exists in the current catalog with different data. Nothing will overwrite it.`,
        )
      }
      continue
    }

    if (records.length === 1 || records.every((record) => areRecordsEqual(record, canonical))) {
      newGames.push(canonical)
    }
  }

  return {
    files: files.map((file) => file.name),
    validGameCount: candidates.length,
    newGames,
    exactDuplicates,
    existingMatches,
    conflicts,
    issues,
    warnings,
  }
}
