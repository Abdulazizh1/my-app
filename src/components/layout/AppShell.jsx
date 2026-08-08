import { Outlet, Navigate } from 'react-router-dom'
import BottomNav from './BottomNav'
import { useAuth } from '../../lib/AuthContext'

export default function AppShell() {
  const { session } = useAuth()
  if (!session || session.role !== 'guardian') return <Navigate to="/login" replace />

  return (
    <div className="min-h-screen bg-app-bg">
      <div className="mx-auto max-w-lg px-4 pb-28 pt-4">
        <Outlet />
      </div>
      <BottomNav />
    </div>
  )
}
