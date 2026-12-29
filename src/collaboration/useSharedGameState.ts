import { useCallback, useEffect, useRef, useState } from 'react'
import type { RealtimeChannel } from '@supabase/supabase-js'
import { createSharedSessionClient } from '../lib/supabase'
import { getSharedSessionAccess, getSharedSessionRole } from './sharedSessions'

export type SharedParticipantRole = 'therapist' | 'client'

interface PresenceRecord {
  role: SharedParticipantRole
}

interface SharedStatePayload<State> {
  value: State
  updatedAt: string
}

type SharedClient = ReturnType<typeof createSharedSessionClient>

async function persistSharedState<State>(
  client: SharedClient,
  channel: RealtimeChannel,
  sessionId: string,
  value: State,
  onError: (message: string) => void,
) {
  let serialized: string
  try {
    serialized = JSON.stringify(value)
  } catch (error) {
    onError(
      error instanceof Error
        ? `This game state cannot be synchronized: ${error.message}`
        : 'This game state cannot be synchronized.',
    )
    return
  }
  if (new TextEncoder().encode(serialized).byteLength > 65_536) {
    onError('The shared game state is too large to synchronize.')
    return
  }

  const { data, error } = await client
    .from('shared_game_session_states')
    .update({ state: value })
    .eq('session_id', sessionId)
    .select('updated_at')
    .single()
  if (error || typeof data?.updated_at !== 'string') {
    onError(
      error
        ? `Game progress could not be saved: ${error.message}`
        : 'Game progress could not be saved.',
    )
    return
  }

  const response = await channel.send({
    type: 'broadcast',
    event: 'state',
    payload: {
      value,
      updatedAt: data.updated_at,
    } satisfies SharedStatePayload<State>,
  })
  onError(
    response === 'ok'
      ? ''
      : 'Game progress was saved, but live updates are reconnecting.',
  )
}

export default function useSharedGameState<State>(
  sessionId: string | undefined,
  role: SharedParticipantRole,
  initialState: State,
) {
  const [value, setValue] = useState(initialState)
  const [peers, setPeers] = useState<PresenceRecord[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const [sessionClosed, setSessionClosed] = useState(false)
  const [connectionError, setConnectionError] = useState('')
  const [remoteRevision, setRemoteRevision] = useState(0)
  const channelRef = useRef<RealtimeChannel | null>(null)
  const clientRef = useRef<SharedClient | null>(null)
  const valueRef = useRef(value)
  const hasLocalChange = useRef(false)
  const newestRemoteTimestamp = useRef('')
  const persistenceQueue = useRef(Promise.resolve())

  useEffect(() => {
    valueRef.current = value
  }, [value])

  const queuePersistence = useCallback((nextValue: State, currentSessionId: string) => {
    const channel = channelRef.current
    const client = clientRef.current
    if (!channel || !client) return

    persistenceQueue.current = persistenceQueue.current
      .then(() =>
        persistSharedState(
          client,
          channel,
          currentSessionId,
          nextValue,
          setConnectionError,
        ),
      )
      .catch((error: unknown) => {
        setConnectionError(
          error instanceof Error
            ? `Game progress could not be saved: ${error.message}`
            : 'Game progress could not be saved.',
        )
      })
  }, [])

  useEffect(() => {
    if (!sessionId) return

    const accessToken = getSharedSessionAccess(sessionId)
    const storedRole = getSharedSessionRole(sessionId)
    if (!accessToken || storedRole !== role) {
      setSessionClosed(true)
      setConnectionError(
        'Shared-session access is missing or does not match this participant. Reopen the invitation link.',
      )
      return
    }

    let disposed = false
    let client: SharedClient
    let channel: RealtimeChannel
    try {
      client = createSharedSessionClient(accessToken)
      clientRef.current = client
      channel = client.channel(`shared-game:${sessionId}`, {
        config: {
          private: true,
          presence: { key: crypto.randomUUID() },
        },
      })
      channelRef.current = channel
    } catch (error) {
      setSessionClosed(true)
      setConnectionError(
        error instanceof Error ? error.message : 'Could not connect to the shared session.',
      )
      return
    }

    channel
      .on('broadcast', { event: 'state' }, ({ payload }) => {
        if (
          !payload ||
          typeof payload !== 'object' ||
          !('value' in payload) ||
          !('updatedAt' in payload) ||
          typeof payload.updatedAt !== 'string' ||
          payload.updatedAt <= newestRemoteTimestamp.current
        ) {
          return
        }
        newestRemoteTimestamp.current = payload.updatedAt
        valueRef.current = payload.value as State
        setValue(payload.value as State)
        setRemoteRevision((current) => current + 1)
      })
      .on('broadcast', { event: 'closed' }, () => {
        setSessionClosed(true)
        setIsConnected(false)
        setConnectionError('The therapist has ended this session.')
      })
      .on('presence', { event: 'sync' }, () => {
        const presence = channel.presenceState<PresenceRecord>()
        setPeers(
          Object.values(presence)
            .flat()
            .filter((participant) => participant.role !== role),
        )
      })
      .subscribe(async (status) => {
        if (disposed) return
        if (status === 'SUBSCRIBED') {
          setIsConnected(true)
          setSessionClosed(false)
          setConnectionError('')
          const trackResult = await channel.track({ role } satisfies PresenceRecord)
          if (trackResult !== 'ok') {
            setConnectionError('Connected, but participant presence is unavailable.')
          }

          const { data, error } = await client
            .from('shared_game_session_states')
            .select('state, updated_at')
            .eq('session_id', sessionId)
            .maybeSingle()
          if (disposed) return
          if (error) {
            setConnectionError(`Saved game progress could not be loaded: ${error.message}`)
            return
          }
          if (!data) {
            setSessionClosed(true)
            setIsConnected(false)
            setConnectionError('This shared session is no longer available.')
            return
          }
          if (
            data.state !== null &&
            typeof data.updated_at === 'string' &&
            data.updated_at > newestRemoteTimestamp.current
          ) {
            newestRemoteTimestamp.current = data.updated_at
            hasLocalChange.current = false
            valueRef.current = data.state as State
            setValue(data.state as State)
            setRemoteRevision((current) => current + 1)
          } else if (data.state === null && hasLocalChange.current) {
            queuePersistence(valueRef.current, sessionId)
          }
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setIsConnected(false)
          setConnectionError('Connection interrupted. Reconnecting to the session…')
        } else if (status === 'CLOSED') {
          setIsConnected(false)
        }
      })

    return () => {
      disposed = true
      channelRef.current = null
      clientRef.current = null
      void client.removeChannel(channel)
    }
  }, [queuePersistence, role, sessionId])

  const updateValue = useCallback(
    (nextValue: State) => {
      if (!sessionId || sessionClosed) return
      hasLocalChange.current = true
      valueRef.current = nextValue
      setValue(nextValue)
      queuePersistence(nextValue, sessionId)
    },
    [queuePersistence, sessionClosed, sessionId],
  )

  return {
    value,
    remoteRevision,
    setValue: updateValue,
    therapistConnected:
      (isConnected && role === 'therapist') ||
      peers.some((participant) => participant.role === 'therapist'),
    clientConnected:
      (isConnected && role === 'client') ||
      peers.some((participant) => participant.role === 'client'),
    sessionClosed,
    connectionError,
  }
}
