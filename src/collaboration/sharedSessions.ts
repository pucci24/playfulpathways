import { FunctionsHttpError } from '@supabase/supabase-js'
import { isTherapeuticGame } from '../lib/gameCatalogValidation'
import { supabase, supabaseConfigurationError } from '../lib/supabase'
import type { TherapeuticGame } from '../types/game'

const ACCESS_TOKEN_PREFIX = 'playful-pathways.shared-session-access.'
const PARTICIPANT_ROLE_PREFIX = 'playful-pathways.shared-session-role.'
const INVITATION_URL_PREFIX = 'playful-pathways.shared-session-invitation.'
const GAME_PREFIX = 'playful-pathways.shared-session-game.'

export interface SharedGameSession {
  id: string
  gameId: string
  gameTitle: string
  createdAt: string
  expiresAt: string
  endedAt: string | null
}

export interface CreatedSharedGameSession {
  session: SharedGameSession
  invitationToken: string
  accessToken: string
  participantRole: 'therapist'
  game: TherapeuticGame
}

export interface RedeemedSharedGameSession {
  sessionId: string
  expiresAt: string
  accessToken: string
  participantRole: 'client'
  game: TherapeuticGame
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isSharedGameSession(value: unknown): value is SharedGameSession {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.gameId === 'string' &&
    typeof value.gameTitle === 'string' &&
    typeof value.createdAt === 'string' &&
    typeof value.expiresAt === 'string' &&
    (value.endedAt === null || typeof value.endedAt === 'string')
  )
}

async function invoke(body: Record<string, unknown>): Promise<unknown> {
  if (!supabase) throw new Error(supabaseConfigurationError)
  const { data, error } = await supabase.functions.invoke<unknown>(
    'shared-sessions',
    { body },
  )
  if (error) {
    if (error instanceof FunctionsHttpError) {
      const responseBody: unknown = await error.context.json().catch(() => null)
      if (isRecord(responseBody) && typeof responseBody.error === 'string') {
        throw new Error(responseBody.error)
      }
    }
    throw error
  }
  if (!data) throw new Error('The shared-session service returned no response.')
  return data
}

export function sharedInvitationUrl(token: string) {
  return `${window.location.origin}${window.location.pathname}#join/${encodeURIComponent(token)}`
}

export function storeSharedSessionAccess(
  sessionId: string,
  accessToken: string,
  role: 'therapist' | 'client',
) {
  window.sessionStorage.setItem(`${ACCESS_TOKEN_PREFIX}${sessionId}`, accessToken)
  window.sessionStorage.setItem(`${PARTICIPANT_ROLE_PREFIX}${sessionId}`, role)
}

export function getSharedSessionAccess(sessionId: string) {
  return window.sessionStorage.getItem(`${ACCESS_TOKEN_PREFIX}${sessionId}`)
}

export function getSharedSessionRole(sessionId: string) {
  const role = window.sessionStorage.getItem(`${PARTICIPANT_ROLE_PREFIX}${sessionId}`)
  return role === 'therapist' || role === 'client' ? role : undefined
}

export function storeSharedSessionInvitation(sessionId: string, url: string) {
  window.sessionStorage.setItem(`${INVITATION_URL_PREFIX}${sessionId}`, url)
}

export function clearSharedSessionCredentials(sessionId: string) {
  window.sessionStorage.removeItem(`${ACCESS_TOKEN_PREFIX}${sessionId}`)
  window.sessionStorage.removeItem(`${PARTICIPANT_ROLE_PREFIX}${sessionId}`)
  window.sessionStorage.removeItem(`${INVITATION_URL_PREFIX}${sessionId}`)
  window.sessionStorage.removeItem(`${GAME_PREFIX}${sessionId}`)
}

export function getSharedSessionInvitation(sessionId: string) {
  return window.sessionStorage.getItem(`${INVITATION_URL_PREFIX}${sessionId}`)
}

export function storeSharedSessionGame(
  sessionId: string,
  game: TherapeuticGame,
) {
  window.sessionStorage.setItem(
    `${GAME_PREFIX}${sessionId}`,
    JSON.stringify(game),
  )
}

export function getSharedSessionGame(sessionId: string) {
  const stored = window.sessionStorage.getItem(`${GAME_PREFIX}${sessionId}`)
  if (!stored) return undefined

  try {
    const parsed: unknown = JSON.parse(stored)
    return isTherapeuticGame(parsed) && parsed.status === 'approved'
      ? parsed
      : undefined
  } catch {
    return undefined
  }
}

export function getSharedGameSessionStatus(
  session: SharedGameSession,
): 'active' | 'expired' | 'ended' {
  if (session.endedAt) return 'ended'
  if (Date.parse(session.expiresAt) <= Date.now()) return 'expired'
  return 'active'
}

export async function createSharedGameSession(
  gameId: string,
): Promise<CreatedSharedGameSession> {
  const response = await invoke({ action: 'create', gameId })
  if (
    !isRecord(response) ||
    !isSharedGameSession(response.session) ||
    typeof response.invitationToken !== 'string' ||
    typeof response.accessToken !== 'string' ||
    response.participantRole !== 'therapist' ||
    !isTherapeuticGame(response.game) ||
    response.game.status !== 'approved'
  ) {
    throw new Error('The shared-session service returned an invalid session.')
  }
  return {
    session: response.session,
    invitationToken: response.invitationToken,
    accessToken: response.accessToken,
    participantRole: 'therapist',
    game: response.game,
  }
}

export async function redeemSharedGameInvitation(
  token: string,
): Promise<RedeemedSharedGameSession> {
  const response = await invoke({ action: 'redeem', token })
  if (
    !isRecord(response) ||
    typeof response.sessionId !== 'string' ||
    typeof response.expiresAt !== 'string' ||
    typeof response.accessToken !== 'string' ||
    response.participantRole !== 'client' ||
    !isTherapeuticGame(response.game) ||
    response.game.status !== 'approved'
  ) {
    throw new Error('The shared-session service returned an invalid invitation.')
  }
  return {
    sessionId: response.sessionId,
    expiresAt: response.expiresAt,
    accessToken: response.accessToken,
    participantRole: 'client',
    game: response.game,
  }
}

export async function listSharedGameSessions() {
  const response = await invoke({ action: 'list' })
  if (
    !isRecord(response) ||
    !Array.isArray(response.sessions) ||
    !response.sessions.every(isSharedGameSession)
  ) {
    throw new Error('The shared-session service returned an invalid session list.')
  }
  return response.sessions
}

export async function endSharedGameSession(sessionId: string) {
  const response = await invoke({ action: 'end', sessionId })
  if (!isRecord(response) || response.ended !== true) {
    throw new Error('The shared session could not be ended.')
  }
}
