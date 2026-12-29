import { useState } from 'react'
import type { TherapeuticGame } from '../types/game'
import { isTherapeuticGame } from '../lib/gameCatalogValidation'
import { builtInGames, OLD_SAMPLE_IDS } from '../data/games'

export const ADMIN_STORAGE_KEY = 'playful-pathways.admin-games.v2'
const OLD_STORAGE_KEY = 'playful-pathways.admin-games.v1'

interface LoadedGameStore {
  games: TherapeuticGame[]
  error: string | null
  canPersist: boolean
}

const builtInById = new Map(builtInGames.map((game) => [game.id, game]))

/** Only new and changed games are stored, so updates to built-in ones still arrive. */
function changesOnly(games: TherapeuticGame[]) {
  return games.filter((game) => JSON.stringify(game) !== JSON.stringify(builtInById.get(game.id)))
}

function withChanges(changes: TherapeuticGame[]) {
  const changed = new Map(changes.map((game) => [game.id, game]))
  return [
    ...builtInGames.map((game) => changed.get(game.id) ?? game),
    ...changes.filter((game) => !builtInById.has(game.id)),
  ]
}

function readGameStore(): LoadedGameStore {
  if (!import.meta.env.DEV) {
    return {
      games: builtInGames,
      error:
        'On the published site, catalog changes last only until the page is closed. Edit on the local development server to keep them.',
      canPersist: false,
    }
  }

  try {
    const saved = window.localStorage.getItem(ADMIN_STORAGE_KEY)
    const old = saved === null ? window.localStorage.getItem(OLD_STORAGE_KEY) : null
    const parsed: unknown = JSON.parse(saved ?? old ?? '[]')
    if (!Array.isArray(parsed) || !parsed.every(isTherapeuticGame)) {
      return {
        games: builtInGames,
        error: 'Saved catalog changes aren’t in the expected format, so they’re not shown. Nothing has been deleted.',
        canPersist: false,
      }
    }
    // The first prototype stored its samples too. Keep only games someone made.
    const changes = old === null ? parsed : parsed.filter((game) => !OLD_SAMPLE_IDS.includes(game.id))
    return { games: withChanges(changes), error: null, canPersist: true }
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Unknown error'
    return {
      games: builtInGames,
      error: `Saved catalog changes could not be read: ${reason}. New changes are not being saved.`,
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
          JSON.stringify(changesOnly(nextGames)),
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
