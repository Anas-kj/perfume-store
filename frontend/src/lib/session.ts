import type { AuthResponse } from '../types/api'

const KEY = 'saffra.session'

export function loadSession(): AuthResponse | null {
  try {
    const raw = localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY)
    if (!raw) return null
    const session = JSON.parse(raw) as AuthResponse
    if (new Date(session.expiresAt).getTime() > Date.now()) return session
  } catch {
  }
  clearSession()
  return null
}

export function saveSession(session: AuthResponse, remember: boolean) {
  clearSession()
  const storage = remember ? localStorage : sessionStorage
  storage.setItem(KEY, JSON.stringify(session))
}

export function clearSession() {
  localStorage.removeItem(KEY)
  sessionStorage.removeItem(KEY)
}
