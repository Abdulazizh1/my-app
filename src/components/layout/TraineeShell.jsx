import { NavLink, Outlet, Navigate } from 'react-router-dom'
import { Home, CalendarDays, Bus, Bell, User } from 'lucide-react'
import { useAuth } from '../../lib/AuthContext'
import { useDb } from '../../lib/DbContext'

function unreadCount(db, session) {
  if (!session) return 0
  return db.notifications.filter((n) => n.userId === session.userId && !n.read).length
}

export default function TraineeShell() {
  const { session } = useAuth()
  const { db } = useDb()
  if (!session || session.role !== 'trainee') return <Navigate to="/login" replace />
  const unread = unreadCount(db, session)

  const linkClass = ({ isActive }) =>
    `flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[11px] font-bold transition-colors ${
      isActive ? 'text-brand' : 'text-text-soft'
    }`

  return (
    <div className="min-h-screen bg-app-bg">
      <div className="mx-auto max-w-lg px-4 pb-28 pt-4">
        <Outlet />
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-lg items-center px-1">
          <NavLink to="/trainee/notifications" className={linkClass}>
            {() => (
              <>
                <span className="relative">
                  <Bell size={22} />
                  {unread > 0 && (
                    <span className="absolute -top-1 -end-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold text-white">
                      {unread}
                    </span>
                  )}
                </span>
                الإشعارات
              </>
            )}
          </NavLink>
          <NavLink to="/trainee/schedule" className={linkClass}>
            <CalendarDays size={22} />
            الجدول
          </NavLink>
          <NavLink to="/trainee" end className="flex flex-1 flex-col items-center justify-center">
            {({ isActive }) => (
              <div className={`-mt-6 flex h-16 w-16 items-center justify-center rounded-full border-4 border-app-bg shadow-lg transition-transform bg-brand ${isActive ? 'scale-105' : ''}`}>
                <Home size={26} color="white" strokeWidth={2.2} />
              </div>
            )}
          </NavLink>
          <NavLink to="/trainee/trips" className={linkClass}>
            <Bus size={22} />
            الرحلات
          </NavLink>
          <NavLink to="/trainee/profile" className={linkClass}>
            <User size={22} />
            حسابي
          </NavLink>
        </div>
      </nav>
    </div>
  )
}
