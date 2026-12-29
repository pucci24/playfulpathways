import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { Session } from '@supabase/supabase-js'
import { AuthContext, type AuthContextValue } from './authContext'
import type { AccountRole, UserProfile } from './profileTypes'
import {
  isSupabaseConfigured,
  supabase,
  supabaseConfigurationError,
} from '../lib/supabase'

function isAccountRole(value: unknown): value is AccountRole {
  return value === 'user' || value === 'therapist' || value === 'admin'
}

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [profileError, setProfileError] = useState('')
  const [passwordRecovery, setPasswordRecovery] = useState(false)
  const profileRequestId = useRef(0)
  const authEventVersion = useRef(0)
  const activeUserId = useRef<string | null>(null)

  const loadProfile = useCallback(async (userId: string) => {
    if (!supabase) return
    const requestId = ++profileRequestId.current
    setProfile(null)
    setProfileError('')
    setLoading(true)

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, display_name, role')
        .eq('id', userId)
        .maybeSingle()

      if (requestId !== profileRequestId.current) return
      if (error) throw error
      if (!data || !isAccountRole(data.role)) {
        throw new Error(
          'Your account profile is missing or has an invalid role. Apply the Supabase profile migration, then try again.',
        )
      }

      setProfile({
        id: data.id,
        displayName: data.display_name,
        role: data.role,
      })
    } catch (error) {
      if (requestId === profileRequestId.current) {
        setProfileError(
          errorMessage(error, 'Could not load your account profile.'),
        )
      }
    } finally {
      if (requestId === profileRequestId.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!supabase) return

    let active = true
    const initialRequestVersion = authEventVersion.current
    const { data } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return
      authEventVersion.current += 1
      activeUserId.current = nextSession?.user.id ?? null
      setSession(nextSession)
      if (event === 'PASSWORD_RECOVERY') setPasswordRecovery(true)
      if (event === 'SIGNED_OUT') setPasswordRecovery(false)

      if (nextSession) {
        const userId = nextSession.user.id
        window.setTimeout(() => {
          if (active && activeUserId.current === userId) {
            void loadProfile(userId)
          }
        }, 0)
      } else {
        profileRequestId.current += 1
        setProfile(null)
        setProfileError('')
        setLoading(false)
      }
    })

    void supabase.auth.getSession().then(({ data: sessionData, error }) => {
      if (!active) return
      if (authEventVersion.current !== initialRequestVersion) return
      if (error) {
        setProfileError(error.message)
        setLoading(false)
        return
      }
      activeUserId.current = sessionData.session?.user.id ?? null
      setSession(sessionData.session)
      if (sessionData.session) {
        void loadProfile(sessionData.session.user.id)
      } else {
        setLoading(false)
      }
    })

    return () => {
      active = false
      data.subscription.unsubscribe()
      profileRequestId.current += 1
    }
  }, [loadProfile])

  const requireClient = () => {
    if (!supabase || !isSupabaseConfigured) {
      throw new Error(supabaseConfigurationError)
    }
    return supabase
  }

  const signUp: AuthContextValue['signUp'] = async (
    email,
    password,
    displayName,
  ) => {
    const client = requireClient()
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName.trim() },
        emailRedirectTo: `${window.location.origin}${window.location.pathname}#therapist/login?confirmed=1`,
      },
    })
    if (error) throw error
    return Boolean(data.session)
  }

  const signIn: AuthContextValue['signIn'] = async (email, password) => {
    const { error } = await requireClient().auth.signInWithPassword({
      email,
      password,
    })
    if (error) throw error
  }

  const signOut = async () => {
    const { error } = await requireClient().auth.signOut()
    if (error) throw error
  }

  const requestPasswordReset: AuthContextValue['requestPasswordReset'] =
    async (email) => {
      const { error } = await requireClient().auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}${window.location.pathname}#therapist/recover?reset=1`,
      })
      if (error) throw error
    }

  const updatePassword: AuthContextValue['updatePassword'] = async (
    password,
  ) => {
    const { error } = await requireClient().auth.updateUser({ password })
    if (error) throw error
    setPasswordRecovery(false)
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        profile,
        loading,
        profileError,
        passwordRecovery,
        signUp,
        signIn,
        signOut,
        requestPasswordReset,
        updatePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
