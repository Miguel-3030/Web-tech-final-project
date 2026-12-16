import { Navigate } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'

export default function ProtectedRoute({ roles, children }) {
  const { session } = useAuth()
  if (!session) return <Navigate to="/login" replace />
  if (roles && !roles.includes(session.role)) {
    return <Navigate to={session.role === 'CLIENT' ? '/my-loans' : '/staff'} replace />
  }
  return children
}
