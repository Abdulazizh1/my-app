import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  Bus,
  Newspaper,
  FileText,
  CalendarClock,
  Bell,
  ChevronDown,
  Clock3,
  ChevronLeft,
} from 'lucide-react'
import Card from '../components/ui/Card'
import IconTile from '../components/ui/IconTile'
import Avatar from '../components/ui/Avatar'
import { useDb } from '../lib/DbContext'
import { useAuth } from '../lib/AuthContext'
import { useActiveTrainee } from '../lib/hooks'
import { useLang } from '../lib/i18n'
import { todayISO, formatTime, timeUntil } from '../lib/format'

const SERVICES = [
  { to: '/app/schedule', icon: CalendarDays, label: 'الجدول', color: '#0B6E5F' },
  { to: '/app/trips', icon: Bus, label: 'الرحلات', color: '#F1731F' },
  { to: '/app/news', icon: Newspaper, label: 'الأخبار', color: '#0B6E5F' },
  { to: '/app/permissions', icon: FileText, label: 'الاستئذان', color: '#16A34A' },
  { to: '/app/appointments', icon: CalendarClock, label: 'حجز موعد', color: '#F1731F' },
  { to: '/app/notifications', icon: Bell, label: 'الإشعارات', color: '#DC2626' },
]

export default function Home() {
  const { db } = useDb()
  const { selectTrainee } = useAuth()
  const { trainee, guardian, siblings, track } = useActiveTrainee()
  const { lang } = useLang()
  const [switcherOpen, setSwitcherOpen] = useState(false)
  const today = todayISO()

  const attendanceStats = useMemo(() => {
    if (!trainee) return { programDays: 0, present: 0, absent: 0, pct: 0 }
    const records = db.attendanceRecords.filter((r) => r.traineeId === trainee.id)
    const present = records.filter((r) => r.status === 'present' || r.status === 'late').length
    const absent = records.filter((r) => r.status === 'absent').length
    const programDays = records.length
    const pct = programDays ? Math.round((present / programDays) * 100) : 0
    return { programDays, present, absent, pct }
  }, [db, trainee])

  const todaySessions = useMemo(
    () =>
      db.sessions
        .filter((s) => s.date === today && (!s.groupId || s.groupId === trainee?.groupId))
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [db, today, trainee],
  )

  const nowMinutes = new Date().getHours() * 60 + new Date().getMinutes()
  const currentOrNext = todaySessions.find((s) => {
    const [eh, em] = s.endTime.split(':').map(Number)
    return eh * 60 + em >= nowMinutes
  })

  const urgentNews = useMemo(
    () =>
      [...db.newsPosts]
        .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
        .slice(0, 3),
    [db],
  )

  if (!trainee) {
    return <p className="p-6 text-center text-text-soft">لا يوجد متدرب مرتبط بهذا الحساب.</p>
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Header / welcome card */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-text-soft">مرحباً بك 👋</p>
          <h1 className="text-xl font-extrabold text-text">{guardian?.name}</h1>
        </div>
        <Link to="/app/notifications" className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm">
          <Bell size={20} />
        </Link>
      </div>

      <Card className="relative bg-gradient-to-l from-brand to-brand-dark text-white">
        <div className="flex items-center gap-3">
          <Avatar name={trainee.name} color="rgba(255,255,255,0.25)" size={56} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-lg font-extrabold">{trainee.name}</p>
            <p className="truncate text-sm text-white/80">{track?.name}</p>
          </div>
          {siblings.length > 1 && (
            <button
              onClick={() => setSwitcherOpen((v) => !v)}
              className="flex items-center gap-1 rounded-full bg-white/15 px-3 py-2 text-xs font-bold"
            >
              تبديل <ChevronDown size={14} />
            </button>
          )}
        </div>

        {switcherOpen && (
          <div className="mt-3 flex flex-col gap-1.5 border-t border-white/20 pt-3">
            {siblings
              .filter((s) => s.id !== trainee.id)
              .map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    selectTrainee(s.id)
                    setSwitcherOpen(false)
                  }}
                  className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-start text-sm font-bold"
                >
                  <Avatar name={s.name} color="rgba(255,255,255,0.3)" size={28} />
                  {s.name}
                </button>
              ))}
          </div>
        )}
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="items-center text-center">
          <p className="text-2xl font-extrabold text-brand">{attendanceStats.programDays}</p>
          <p className="mt-1 text-xs font-bold text-text-soft">أيام البرنامج</p>
        </Card>
        <Link to="/app/attendance">
          <Card className="items-center text-center">
            <p className="text-2xl font-extrabold text-success">{attendanceStats.pct}%</p>
            <p className="mt-1 text-xs font-bold text-text-soft">نسبة الحضور</p>
          </Card>
        </Link>
        <Card className="items-center text-center">
          <p className="text-2xl font-extrabold text-accent">{attendanceStats.absent}</p>
          <p className="mt-1 text-xs font-bold text-text-soft">أيام الغياب</p>
        </Card>
      </div>

      {/* Current / next session */}
      {currentOrNext && (
        <Card className="flex-row items-center gap-3 border-2 border-accent/30 bg-accent-light">
          <IconTile icon={Clock3} color="#F1731F" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-accent">{timeUntil(`${today}T${currentOrNext.startTime}`, lang)}</p>
            <p className="truncate font-extrabold text-text">{currentOrNext.title}</p>
            <p className="text-xs text-text-soft">
              {formatTime(currentOrNext.startTime, lang)} - {formatTime(currentOrNext.endTime, lang)} · {currentOrNext.room}
            </p>
          </div>
        </Card>
      )}

      {/* Services grid */}
      <div>
        <h2 className="mb-2 text-sm font-extrabold text-text-soft">الخدمات</h2>
        <div className="grid grid-cols-3 gap-3">
          {SERVICES.map((s) => (
            <Link key={s.to} to={s.to} className="flex flex-col items-center gap-2 rounded-2xl bg-white p-3 text-center shadow-sm">
              <IconTile icon={s.icon} color={s.color} />
              <span className="text-xs font-bold text-text">{s.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* News ticker */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-text-soft">آخر الأخبار</h2>
          <Link to="/app/news" className="flex items-center text-xs font-bold text-brand">
            عرض الكل <ChevronLeft size={14} />
          </Link>
        </div>
        <div className="flex flex-col gap-2">
          {urgentNews.map((n) => (
            <Link
              key={n.id}
              to={`/app/news/${n.id}`}
              className="flex items-center gap-2 rounded-xl bg-white px-3 py-2.5 text-sm shadow-sm"
            >
              {n.urgent && <span className="h-2 w-2 shrink-0 rounded-full bg-danger" />}
              <span className="truncate font-bold text-text">{n.title}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Motivational banner */}
      <div className="rounded-2xl bg-gradient-to-l from-accent to-[#ff9a52] p-5 text-center text-white">
        <p className="text-lg font-extrabold">طموحنا عنان السماء 🚀</p>
        <p className="mt-1 text-sm text-white/90">استمر يا بطل، الشارة القادمة قريبة!</p>
      </div>
    </div>
  )
}
