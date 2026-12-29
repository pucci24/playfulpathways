import { createContext } from 'react'
import type { Session } from '@supabase/supabase-js'
import type { AccountRole, UserProfile } from './profileTypes'

export interface AuthContextValue {
  session: Session | null
  user: Session['user'] | null
  profile: UserProfile | null
  loading: boolean
  profileError: string
  passwordRecovery: boolean
  signUp: (
    email: string,
    password: string,
    displayName: string,
  ) => Promise<boolean>
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  requestPasswordReset: (email: string) => Promise<void>
  updatePassword: (password: string) => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export type { AccountRole, UserProfile }
