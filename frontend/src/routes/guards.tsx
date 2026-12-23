import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../features/auth/useAuth'
import { ForbiddenPage } from '../pages/ErrorPages'

/** Sends anonymous visitors to login, then back to the page they wanted. */
export function ProtectedRoute() {
  const { user } = useAuth()
  const { pathname, search } = useLocation()

  if (!user) return <Navigate to="/login" replace state={{ from: pathname + search }} />
  return <Outlet />
}

/** Presentation only — the API enforces the same rule on every admin endpoint. */
export function AdminRoute() {
  const { isAdmin } = useAuth()
  return isAdmin ? <Outlet /> : <ForbiddenPage />
}
