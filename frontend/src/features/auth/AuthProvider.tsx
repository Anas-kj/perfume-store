import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { api, onUnauthorized } from '../../lib/api'
import { clearSession, loadSession, saveSession } from '../../lib/session'
import type { AuthResponse, User } from '../../types/api'
import { AuthContext, type AuthContextValue } from './useAuth'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<User | null>(() => loadSession()?.user ?? null)

  const logout = useCallback(() => {
    clearSession()
    setUser(null)
    // Cached carts and orders belong to the person who just left.
    queryClient.clear()
  }, [queryClient])

  useEffect(() => onUnauthorized(logout), [logout])

  const value = useMemo<AuthContextValue>(() => {
    const start = (session: AuthResponse, remember: boolean) => {
      saveSession(session, remember)
      queryClient.clear()
      setUser(session.user)
      return session.user
    }

    return {
      user,
      isAdmin: user?.role === 'Admin',
      logout,
      login: async ({ email, password, remember }) =>
        start((await api.post<AuthResponse>('/auth/login', { email, password })).data, remember),
      register: async (input) =>
        start((await api.post<AuthResponse>('/auth/register', input)).data, false),
    }
  }, [user, logout, queryClient])

  return <AuthContext value={value}>{children}</AuthContext>
}
