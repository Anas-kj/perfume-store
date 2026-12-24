import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../features/auth/useAuth'
import { ForbiddenPage } from './ErrorPages'

export function ProtectedRoute() {
  const { user } = useAuth()
  const { pathname, search } = useLocation()

  if (!user) return <Navigate to="/login" replace state={{ from: pathname + search }} />
  return <Outlet />
}

export function AdminRoute() {
  const { isAdmin } = useAuth()
  return isAdmin ? <Outlet /> : <ForbiddenPage />
}
