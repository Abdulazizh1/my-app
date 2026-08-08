import { NavLink } from 'react-router-dom'
import { MessageCircle, User, Home, Grid3x3, Bell } from 'lucide-react'
import { useLang } from '../../lib/i18n'
import { useDb } from '../../lib/DbContext'
import { useAuth } from '../../lib/AuthContext'

function unreadCount(db, session) {
  if (!session) return 0
  return db.notifications.filter((n) => n.userId === session.userId && !n.read).length
}

export default function BottomNav() {
  const { t } = useLang()
  const { db } = useDb()
  const { session } = useAuth()
  const unread = unreadCount(db, session)

  const linkClass = ({ isActive }) =>
    `flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[11px] font-bold transition-colors ${
      isActive ? 'text-brand' : 'text-text-soft'
    }`

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-lg items-center px-1">
        <NavLink to="/app/messages" className={linkClass}>
          <MessageCircle size={22} />
          {t('nav_messages')}
        </NavLink>
        <NavLink to="/app/profile" className={linkClass}>
          <User size={22} />
          {t('nav_profile')}
        </NavLink>
        <NavLink to="/app" end className="flex flex-1 flex-col items-center justify-center">
          {({ isActive }) => (
            <div
              className={`-mt-6 flex h-16 w-16 items-center justify-center rounded-full border-4 border-app-bg shadow-lg transition-transform ${
                isActive ? 'bg-brand scale-105' : 'bg-brand'
              }`}
            >
              <Home size={26} color="white" strokeWidth={2.2} />
            </div>
          )}
        </NavLink>
        <NavLink to="/app/more" className={linkClass}>
          <Grid3x3 size={22} />
          {t('nav_more')}
        </NavLink>
        <NavLink to="/app/notifications" className={`relative ${linkClass({ isActive: false })}`}>
          {({ isActive }) => (
            <>
              <span className="relative">
                <Bell size={22} className={isActive ? 'text-brand' : 'text-text-soft'} />
                {unread > 0 && (
                  <span className="absolute -top-1 -end-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold text-white">
                    {unread}
                  </span>
                )}
              </span>
              <span className={isActive ? 'text-brand' : 'text-text-soft'}>{t('nav_notifications')}</span>
            </>
          )}
        </NavLink>
      </div>
    </nav>
  )
}
