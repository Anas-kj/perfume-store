import type { AuthResponse } from '../types/api'

const KEY = 'saffra.session'

/** The saved login, or null when there is none or its token has expired. */
export function loadSession(): AuthResponse | null {
  try {
    const raw = localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY)
    if (!raw) return null
    const session = JSON.parse(raw) as AuthResponse
    if (new Date(session.expiresAt).getTime() > Date.now()) return session
  } catch {
    // Unreadable storage is treated the same as being signed out.
  }
  clearSession()
  return null
}

/** "Remember me" outlives the browser window; otherwise the login ends with it. */
export function saveSession(session: AuthResponse, remember: boolean) {
  clearSession()
  const storage = remember ? localStorage : sessionStorage
  storage.setItem(KEY, JSON.stringify(session))
}

export function clearSession() {
  localStorage.removeItem(KEY)
  sessionStorage.removeItem(KEY)
}
