import { createContext, useContext } from 'react'
import type { User } from '../../types/api'

export type AuthContextValue = {
  user: User | null
  isAdmin: boolean
  login: (input: { email: string; password: string; remember: boolean }) => Promise<User>
  register: (input: { fullName: string; email: string; password: string }) => Promise<User>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
