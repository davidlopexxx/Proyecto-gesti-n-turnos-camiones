import { Navigate, Outlet } from 'react-router-dom'

import { useAuth } from '../store/auth'

export default function RutaProtegida() {
  const token = useAuth((estado) => estado.token)

  if (!token) return <Navigate to="/login" replace />

  return <Outlet />
}