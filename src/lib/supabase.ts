import { createClient } from '@supabase/supabase-js'

const projectUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? ''
const publishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ?? ''

function isAllowedProjectUrl(value: string) {
  try {
    const url = new URL(value)
    const isLocalDevelopmentUrl =
      import.meta.env.DEV &&
      ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) &&
      url.protocol === 'http:'
    return url.protocol === 'https:' || isLocalDevelopmentUrl
  } catch {
    return false
  }
}

export const supabaseConfigurationError = !projectUrl
  ? 'Add VITE_SUPABASE_URL to .env.local.'
  : !publishableKey
    ? 'Add VITE_SUPABASE_PUBLISHABLE_KEY to .env.local.'
    : !publishableKey.startsWith('sb_publishable_')
      ? 'VITE_SUPABASE_PUBLISHABLE_KEY must start with sb_publishable_. Never use a secret or service-role key in the frontend.'
    : !isAllowedProjectUrl(projectUrl)
      ? 'VITE_SUPABASE_URL must be an HTTPS Supabase project URL (HTTP is allowed for localhost development).'
      : ''

export const isSupabaseConfigured = supabaseConfigurationError === ''

export const supabase = isSupabaseConfigured
  ? createClient(projectUrl, publishableKey, {
      auth: { flowType: 'pkce' },
    })
  : null

export function createSharedSessionClient(accessToken: string) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(supabaseConfigurationError)
  }
  if (!accessToken) {
    throw new Error('Shared-session access is missing. Reopen the invitation link.')
  }

  const client = createClient(projectUrl, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      headers: { Authorization: `Bearer ${accessToken}` },
    },
  })
  client.realtime.setAuth(accessToken)
  return client
}

export async function testSupabaseConnection() {
  if (!isSupabaseConfigured) {
    throw new Error(supabaseConfigurationError)
  }

  const response = await fetch(new URL('/auth/v1/health', projectUrl), {
    headers: { apikey: publishableKey },
    signal: AbortSignal.timeout(8000),
  })

  if (!response.ok) {
    throw new Error(
      `Supabase Auth responded with HTTP ${response.status}. Check the project URL and publishable key.`,
    )
  }

  return 'Supabase Auth is reachable. No account or database data was changed.'
}
