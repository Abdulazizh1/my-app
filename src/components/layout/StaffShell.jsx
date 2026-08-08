import { NavLink, Outlet, Navigate } from 'react-router-dom'
import { Home, ClipboardCheck, CalendarDays, MessageCircle, User } from 'lucide-react'
import { useAuth } from '../../lib/AuthContext'
import { useLang } from '../../lib/i18n'

const NAV = [
  { to: '/staff', end: true, icon: Home, label: 'الرئيسية' },
  { to: '/staff/attendance', icon: ClipboardCheck, label: 'الحضور' },
  { to: '/staff/schedule', icon: CalendarDays, label: 'الجدول' },
  { to: '/staff/messages', icon: MessageCircle, label: 'الرسائل' },
  { to: '/staff/profile', icon: User, label: 'حسابي' },
]

export default function StaffShell() {
  const { session } = useAuth()
  const { dir } = useLang()
  if (!session || session.role !== 'staff') return <Navigate to="/login" replace />

  return (
    <div dir={dir} className="min-h-screen bg-app-bg">
      <div className="mx-auto max-w-lg px-4 pb-24 pt-4">
        <Outlet />
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-lg items-center px-1">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-1 flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-bold transition-colors ${
                  isActive ? 'text-brand' : 'text-text-soft'
                }`
              }
            >
              <item.icon size={22} />
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
