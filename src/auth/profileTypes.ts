export type AccountRole = 'user' | 'therapist' | 'admin'

export interface UserProfile {
  id: string
  displayName: string | null
  role: AccountRole
}
