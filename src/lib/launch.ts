import type { TherapeuticGame } from '../types/game'

/** The session room: children, live sessions, saved work. It has its own page. */
export const KITE_URL = 'kite/'
export const KITE_JOIN_URL = 'kite/#/join'

function kiteId(game: TherapeuticGame) {
  if (game.kiteId) return game.kiteId
  if (game.experience === 'drawing-studio') return 'free-draw'
  if (game.experience === 'feelings-monster') return 'feelings-monster'
  return undefined
}

/** Where "Use this activity" goes, or undefined if the record has nothing to open. */
export function launchHref(game: TherapeuticGame) {
  if (game.experience === 'emotion-explorer') return '#play/emotion-explorer'
  const id = kiteId(game)
  return id ? `kite/#/open/${id}` : undefined
}

/** Opens it with nothing saved. */
export function tryHref(game: TherapeuticGame) {
  const id = kiteId(game)
  return id ? `kite/#/try/${id}` : undefined
}

export function ageLabel(game: TherapeuticGame) {
  if (game.ages) return `Ages ${game.ages}`
  const ages = game.ageGroups.flatMap((group) => group.match(/\d+/g) ?? []).map(Number)
  if (ages.length === 0) return ''
  return game.ageGroups.includes('Adults (25+)')
    ? `Ages ${Math.min(...ages)}+`
    : `Ages ${Math.min(...ages)}–${Math.max(...ages)}`
}
