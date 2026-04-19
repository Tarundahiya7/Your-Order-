import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, user } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (roles && !roles.includes(user?.role)) {
    return <Navigate to="/discover" replace />
  }

  if (
    user?.role === 'RESTAURANT_OWNER' &&
    !user?.restaurantId &&
    location.pathname !== '/owner/create-restaurant'
  ) {
    return <Navigate to="/owner/create-restaurant" replace />
  }

  return children
}