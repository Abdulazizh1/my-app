import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, CalendarCheck, FileText, Newspaper, Award, Bus, CheckCheck } from 'lucide-react'
import EmptyState from '../components/ui/EmptyState'
import { useDb } from '../lib/DbContext'
import { useAuth } from '../lib/AuthContext'
import { useLang } from '../lib/i18n'
import { formatDateTime } from '../lib/format'

const TYPE_ICON = { attendance: CalendarCheck, permission: FileText, news: Newspaper, badge: Award, trip: Bus }

export default function Notifications() {
  const { db, mutate } = useDb()
  const { session } = useAuth()
  const { lang } = useLang()
  const navigate = useNavigate()

  const items = useMemo(
    () => db.notifications.filter((n) => n.userId === session.userId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [db, session],
  )

  function open(n) {
    mutate((d) => {
      const found = d.notifications.find((x) => x.id === n.id)
      if (found) found.read = true
    })
    if (n.deepLink) navigate(n.deepLink)
  }

  function markAllRead() {
    mutate((d) => {
      d.notifications.forEach((n) => {
        if (n.userId === session.userId) n.read = true
      })
    })
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-extrabold text-text">الإشعارات</h1>
        <button onClick={markAllRead} className="flex items-center gap-1 text-xs font-bold text-brand">
          <CheckCheck size={14} /> تحديد الكل كمقروء
        </button>
      </div>

      {items.length === 0 ? (
        <EmptyState icon={Bell} title="لا توجد إشعارات" />
      ) : (
        <div className="flex flex-col gap-2">
          {items.map((n) => {
            const Icon = TYPE_ICON[n.type] ?? Bell
            return (
              <button
                key={n.id}
                onClick={() => open(n)}
                className={`flex items-start gap-3 rounded-2xl p-3 text-start shadow-sm ${n.read ? 'bg-white' : 'bg-brand-tint'}`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-brand shadow-sm">
                  <Icon size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-extrabold text-text">{n.title}</p>
                  <p className="line-clamp-2 text-xs text-text-soft">{n.body}</p>
                  <p className="mt-1 text-[11px] text-text-soft">{formatDateTime(n.createdAt, lang)}</p>
                </div>
                {!n.read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-accent" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
