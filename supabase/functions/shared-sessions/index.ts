import { createClient } from 'npm:@supabase/supabase-js@2'

const baseHeaders = {
  'Access-Control-Allow-Headers':
    'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
}

type SessionRole = 'therapist' | 'client'
type Action = 'create' | 'redeem' | 'list' | 'end'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function base64Url(bytes: Uint8Array) {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}

function encodeJson(value: unknown) {
  return base64Url(new TextEncoder().encode(JSON.stringify(value)))
}

async function digest(value: string) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return Array.from(new Uint8Array(hash), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')
}

async function createParticipantToken(
  sessionId: string,
  role: SessionRole,
  expiresAt: string,
) {
  const secret = Deno.env.get('SUPABASE_JWT_SECRET')
  if (!secret) throw new Error('SUPABASE_JWT_SECRET is not configured.')

  const issuedAt = Math.floor(Date.now() / 1000)
  const expires = Math.floor(Date.parse(expiresAt) / 1000)
  const header = encodeJson({ alg: 'HS256', typ: 'JWT' })
  const payload = encodeJson({
    iss: 'supabase',
    aud: 'authenticated',
    role: 'shared_session_participant',
    sub: crypto.randomUUID(),
    iat: issuedAt,
    exp: expires,
    app_metadata: {
      shared_session_id: sessionId,
      shared_session_role: role,
    },
    user_metadata: {},
  })
  const signingInput = `${header}.${payload}`
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const signature = new Uint8Array(
    await crypto.subtle.sign(
      'HMAC',
      key,
      new TextEncoder().encode(signingInput),
    ),
  )
  return `${signingInput}.${base64Url(signature)}`
}

function serializeApprovedGame(row: Record<string, unknown>) {
  return {
    id: row.id,
    title: row.title,
    shortDescription: row.short_description,
    description: row.description,
    modalities: row.modalities,
    goals: row.goals,
    ageGroups: row.age_groups,
    durationMinutes: row.duration_minutes,
    formats: row.formats,
    difficulty: row.difficulty,
    playMode: row.play_mode,
    skills: row.skills,
    therapistInstructions: row.therapist_instructions,
    clientInstructions: row.client_instructions,
    thumbnailLabel: row.thumbnail_label,
    activityContent: row.activity_content,
    previewType: row.preview_type,
    category: row.category ?? undefined,
    experience: row.experience ?? undefined,
    status: row.status,
    createdAt: row.created_at,
    lastUpdated: row.last_updated,
  }
}

function makeInvitationToken() {
  return base64Url(crypto.getRandomValues(new Uint8Array(32)))
}

Deno.serve(async (request) => {
  const allowedOrigins = (Deno.env.get('SHARED_SESSION_ALLOWED_ORIGINS') ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
  const origin = request.headers.get('origin')
  const originAllowed = !origin || allowedOrigins.includes(origin)
  const headers = {
    ...baseHeaders,
    ...(origin && originAllowed
      ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' }
      : {}),
  }
  const respond = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers })

  if (!allowedOrigins.length) {
    return respond({ error: 'Shared-session origins are not configured.' }, 503)
  }
  if (!originAllowed) return respond({ error: 'Origin is not allowed.' }, 403)
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers })
  }
  if (request.method !== 'POST') return respond({ error: 'Method not allowed.' }, 405)

  const url = Deno.env.get('SUPABASE_URL')
  const anonKey =
    Deno.env.get('SUPABASE_ANON_KEY') ??
    Deno.env.get('SUPABASE_PUBLISHABLE_KEY')
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!url || !anonKey || !serviceKey) {
    return respond({ error: 'Shared sessions are not configured on the server.' }, 503)
  }

  let body: Record<string, unknown>
  try {
    const parsed: unknown = await request.json()
    if (!isRecord(parsed) || typeof parsed.action !== 'string') {
      return respond({ error: 'Invalid request.' }, 400)
    }
    body = parsed
  } catch {
    return respond({ error: 'Invalid request.' }, 400)
  }

  const action = body.action as Action
  if (!['create', 'redeem', 'list', 'end'].includes(action)) {
    return respond({ error: 'Unsupported action.' }, 400)
  }

  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  if (action === 'redeem') {
    const token = body.token
    if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(token)) {
      return respond({ error: 'This invitation is unavailable.' }, 404)
    }
    const { data: session, error: sessionError } = await admin
      .from('shared_game_sessions')
      .select('id, game_id, expires_at, ended_at')
      .eq('invitation_token_hash', await digest(token))
      .maybeSingle()
    if (sessionError) {
      console.error('Could not look up invitation token hash.', sessionError)
      return respond({ error: 'The invitation could not be checked.' }, 503)
    }
    if (
      !session ||
      session.ended_at ||
      Date.parse(session.expires_at) <= Date.now()
    ) {
      return respond({ error: 'This invitation is unavailable.' }, 404)
    }

    const { data: game, error: gameError } = await admin
      .from('games')
      .select('*')
      .eq('id', session.game_id)
      .eq('status', 'approved')
      .maybeSingle()
    if (gameError) {
      console.error('Could not verify invitation game approval.', gameError)
      return respond({ error: 'The invitation could not be checked.' }, 503)
    }
    if (!game) {
      return respond({ error: 'This invitation is unavailable.' }, 404)
    }

    try {
      const accessToken = await createParticipantToken(
        session.id,
        'client',
        session.expires_at,
      )
      return respond({
        sessionId: session.id,
        expiresAt: session.expires_at,
        accessToken,
        participantRole: 'client',
        game: serializeApprovedGame(game),
      })
    } catch (error) {
      console.error('Could not issue session access.', error)
      return respond({ error: 'Shared-session access could not be issued.' }, 503)
    }
  }

  const authorization = request.headers.get('authorization')
  if (!authorization?.startsWith('Bearer ')) {
    return respond({ error: 'Sign in with a therapist account to continue.' }, 401)
  }
  const userClient = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: authorization } },
  })
  const accessToken = authorization.slice('Bearer '.length)
  const { data: userData, error: userError } =
    await userClient.auth.getUser(accessToken)
  if (userError || !userData.user) {
    return respond({ error: 'Sign in with a therapist account to continue.' }, 401)
  }
  const { data: profile, error: profileError } = await admin
    .from('profiles')
    .select('role')
    .eq('id', userData.user.id)
    .maybeSingle()
  if (profileError) {
    console.error('Could not verify session owner role.', {
      message: profileError.message,
      code: profileError.code,
      details: profileError.details,
      hint: profileError.hint,
    })
    return respond({ error: 'The account role could not be verified.' }, 503)
  }
  if (profile?.role !== 'therapist' && profile?.role !== 'admin') {
    return respond({ error: 'A therapist account is required to manage sessions.' }, 403)
  }

  if (action === 'create') {
    const gameId = body.gameId
    if (typeof gameId !== 'string' || gameId.length < 1 || gameId.length > 160) {
      return respond({ error: 'Choose an approved game.' }, 400)
    }
    const { data: game, error: gameError } = await admin
      .from('games')
      .select('*')
      .eq('id', gameId)
      .eq('status', 'approved')
      .maybeSingle()
    if (gameError) {
      console.error('Approved-game lookup failed.', {
        message: gameError.message,
        code: gameError.code,
        details: gameError.details,
        hint: gameError.hint,
      })
      return respond({ error: 'A shared session could not be created.' }, 503)
    }
    if (!game) {
      return respond({ error: 'This game is not approved for sharing.' }, 403)
    }

    const { count, error: rateError } = await admin
      .from('shared_game_sessions')
      .select('id', { count: 'exact', head: true })
      .eq('owner_id', userData.user.id)
      .gte('created_at', new Date(Date.now() - 60_000).toISOString())
    if (rateError) {
      console.error('Session rate-limit query failed.', {
        message: rateError.message,
        code: rateError.code,
        details: rateError.details,
        hint: rateError.hint,
      })
      return respond({ error: 'A shared session could not be created.' }, 503)
    }
    if ((count ?? 0) >= 5) {
      return respond({ error: 'Please wait before creating another session.' }, 429)
    }

    const now = new Date()
    const expiresAt = new Date(now.getTime() + 60 * 60 * 1000).toISOString()
    const invitationToken = makeInvitationToken()
    const { data: session, error: insertError } = await admin
      .from('shared_game_sessions')
      .insert({
        owner_id: userData.user.id,
        game_id: game.id,
        invitation_token_hash: await digest(invitationToken),
        created_at: now.toISOString(),
        expires_at: expiresAt,
      })
      .select('id, game_id, created_at, expires_at, ended_at')
      .single()
    if (insertError || !session) {
      console.error('Shared-session insert failed.', {
        message: insertError?.message,
        code: insertError?.code,
        details: insertError?.details,
        hint: insertError?.hint,
      })
      return respond({ error: 'A shared session could not be created.' }, 503)
    }

    const { error: stateError } = await admin
      .from('shared_game_session_states')
      .insert({ session_id: session.id, state: null })
    if (stateError) {
      await admin.from('shared_game_sessions').delete().eq('id', session.id)
      console.error('Could not initialize shared session state.', stateError)
      return respond({ error: 'A shared session could not be initialized.' }, 503)
    }

    try {
      const accessToken = await createParticipantToken(
        session.id,
        'therapist',
        session.expires_at,
      )
      return respond({
        session: {
          id: session.id,
          gameId: game.id,
          gameTitle: game.title,
          createdAt: session.created_at,
          expiresAt: session.expires_at,
          endedAt: session.ended_at,
        },
        invitationToken,
        accessToken,
        participantRole: 'therapist',
        game: serializeApprovedGame(game),
      })
    } catch (error) {
      await admin.from('shared_game_sessions').delete().eq('id', session.id)
      console.error('Could not issue therapist session access.', error)
      return respond({ error: 'Shared-session access could not be issued.' }, 503)
    }
  }

  if (action === 'list') {
    const { data: sessions, error: listError } = await admin
      .from('shared_game_sessions')
      .select('id, game_id, created_at, expires_at, ended_at')
      .eq('owner_id', userData.user.id)
      .order('created_at', { ascending: false })
      .limit(50)
    if (listError) {
      console.error('Could not list shared sessions.', listError)
      return respond({ error: 'Shared sessions could not be loaded.' }, 503)
    }
    const gameIds = [...new Set((sessions ?? []).map((session) => session.game_id))]
    const { data: games, error: gamesError } = gameIds.length
      ? await admin.from('games').select('id, title').in('id', gameIds)
      : { data: [], error: null }
    if (gamesError) {
      console.error('Could not load shared-session game titles.', gamesError)
      return respond({ error: 'Shared sessions could not be loaded.' }, 503)
    }
    const titles = new Map((games ?? []).map((game) => [game.id, game.title]))
    return respond({
      sessions: (sessions ?? []).map((session) => ({
        id: session.id,
        gameId: session.game_id,
        gameTitle: titles.get(session.game_id) ?? 'Approved activity',
        createdAt: session.created_at,
        expiresAt: session.expires_at,
        endedAt: session.ended_at,
      })),
    })
  }

  const sessionId = body.sessionId
  if (
    typeof sessionId !== 'string' ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      sessionId,
    )
  ) {
    return respond({ error: 'The session could not be found.' }, 404)
  }
  const { data: endedSession, error: endError } = await admin
    .from('shared_game_sessions')
    .update({ ended_at: new Date().toISOString() })
    .eq('id', sessionId)
    .eq('owner_id', userData.user.id)
    .is('ended_at', null)
    .select('id')
    .maybeSingle()
  if (endError) {
    console.error('Could not end shared session.', endError)
    return respond({ error: 'The session could not be ended.' }, 503)
  }
  if (!endedSession) return respond({ error: 'The session could not be found.' }, 404)

  const channel = admin.channel(`shared-game:${sessionId}`, {
    config: { private: true },
  })
  try {
    const joined = await new Promise<boolean>((resolve) => {
      const timeout = setTimeout(() => resolve(false), 4000)
      channel.subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          clearTimeout(timeout)
          resolve(true)
        } else if (
          status === 'CHANNEL_ERROR' ||
          status === 'TIMED_OUT' ||
          status === 'CLOSED'
        ) {
          clearTimeout(timeout)
          resolve(false)
        }
      })
    })
    if (joined) {
      const sendStatus = await channel.send({
        type: 'broadcast',
        event: 'closed',
        payload: {},
      })
      if (sendStatus !== 'ok') {
        console.error('Session ended, but the close event could not be broadcast.')
      }
    } else {
      console.error('Session ended, but the private realtime channel could not be joined.')
    }
  } catch (error) {
    console.error('Session ended, but the close event could not be broadcast.', error)
  } finally {
    await admin.removeChannel(channel)
  }
  return respond({ ended: true })
})
