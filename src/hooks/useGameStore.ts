import { useState } from 'react'
import type { TherapeuticGame } from '../types/game'
import { isTherapeuticGame } from '../lib/gameCatalogValidation'
import { sampleGames } from '../data/games'

export const ADMIN_STORAGE_KEY = 'playful-pathways.admin-games.v1'

interface LoadedGameStore {
  games: TherapeuticGame[]
  error: string | null
  canPersist: boolean
}

function cloneSampleGames(): TherapeuticGame[] {
  return sampleGames.map((game) => ({
    ...game,
    modalities: [...game.modalities],
    goals: [...game.goals],
    ageGroups: [...game.ageGroups],
    formats: [...game.formats],
    skills: [...game.skills],
    therapistInstructions: [...game.therapistInstructions],
  }))
}

function readGameStore(): LoadedGameStore {
  if (!import.meta.env.DEV) {
    return {
      games: [],
      error:
        'The administrator dashboard and local storage are available only on the local Vite development server.',
      canPersist: false,
    }
  }

  try {
    const savedGames = window.localStorage.getItem(ADMIN_STORAGE_KEY)
    if (savedGames === null) {
      return { games: cloneSampleGames(), error: null, canPersist: true }
    }

    const parsed: unknown = JSON.parse(savedGames)
    if (!Array.isArray(parsed) || !parsed.every(isTherapeuticGame)) {
      return {
        games: cloneSampleGames(),
        error:
          'Saved administrator data is not in the expected format. Demo data is shown; reset local data to continue saving.',
        canPersist: false,
      }
    }

    const savedIds = new Set(parsed.map((game) => game.id))
    const newBuiltInGames = cloneSampleGames().filter(
      (game) => game.experience && !savedIds.has(game.id),
    )
    return {
      games: [...parsed, ...newBuiltInGames],
      error: null,
      canPersist: true,
    }
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Unknown error'
    return {
      games: cloneSampleGames(),
      error: `Local administrator data could not be read: ${reason}. Demo data is shown and changes are not being saved.`,
      canPersist: false,
    }
  }
}

export default function useGameStore() {
  const [loadedStore] = useState(readGameStore)
  const [games, setGames] = useState(loadedStore.games)
  const [storageError, setStorageError] = useState(loadedStore.error)
  const [canPersist, setCanPersist] = useState(loadedStore.canPersist)
  const [canExportLocalCatalog] = useState(
    import.meta.env.DEV && loadedStore.error === null,
  )

  const persistGames = (
    nextGames: TherapeuticGame[],
    retryStorage = false,
  ) => {
    if (import.meta.env.DEV && (canPersist || retryStorage)) {
      try {
        window.localStorage.setItem(
          ADMIN_STORAGE_KEY,
          JSON.stringify(nextGames),
        )
        setStorageError(null)
        setCanPersist(true)
      } catch (error) {
        const reason = error instanceof Error ? error.message : 'Unknown error'
        setStorageError(
          `Local administrator data could not be saved: ${reason}. Changes will be lost when this page closes.`,
        )
        setCanPersist(false)
      }
    }

    setGames(nextGames)
  }

  const updateGames = (
    update: (currentGames: TherapeuticGame[]) => TherapeuticGame[],
  ) => {
    persistGames(update(games))
  }

  return {
    games,
    updateGames,
    storageError,
    canExportLocalCatalog,
  }
}
