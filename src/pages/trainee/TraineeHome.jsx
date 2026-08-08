import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, Bus, Newspaper, Award, Bell, Clock3, ChevronLeft } from 'lucide-react'
import Card from '../../components/ui/Card'
import IconTile from '../../components/ui/IconTile'
import Avatar from '../../components/ui/Avatar'
import { useDb } from '../../lib/DbContext'
import { useActiveTrainee } from '../../lib/hooks'
import { useLang } from '../../lib/i18n'
import { todayISO, formatTime, timeUntil } from '../../lib/format'

const SERVICES = [
  { to: '/trainee/schedule', icon: CalendarDays, label: 'الجدول', color: '#0B6E5F' },
  { to: '/trainee/trips', icon: Bus, label: 'الرحلات', color: '#F1731F' },
  { to: '/trainee/news', icon: Newspaper, label: 'الأخبار', color: '#0B6E5F' },
  { to: '/trainee/honor-board', icon: Award, label: 'لوحة التكريم', color: '#E0A21B' },
  { to: '/trainee/attendance', icon: Clock3, label: 'حضوري', color: '#16A34A' },
  { to: '/trainee/notifications', icon: Bell, label: 'الإشعارات', color: '#DC2626' },
]

export default function TraineeHome() {
  const { db } = useDb()
  const { trainee, track } = useActiveTrainee()
  const { lang } = useLang()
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
    () => [...db.newsPosts].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt)).slice(0, 3),
    [db],
  )

  if (!trainee) return <p className="p-6 text-center text-text-soft">تعذر تحميل بياناتك.</p>

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar name={trainee.name} color={trainee.color} size={48} />
          <div>
            <p className="text-sm text-text-soft">مرحباً 👋</p>
            <h1 className="text-lg font-extrabold text-text">{trainee.name}</h1>
          </div>
        </div>
        <Link to="/trainee/notifications" className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm">
          <Bell size={20} />
        </Link>
      </div>

      <Card className="bg-gradient-to-l from-brand to-brand-dark text-white">
        <p className="text-sm text-white/80">مسارك الصيفي</p>
        <p className="text-lg font-extrabold">{track?.name}</p>
      </Card>

      <div className="grid grid-cols-3 gap-3">
        <Card className="items-center text-center">
          <p className="text-2xl font-extrabold text-brand">{attendanceStats.programDays}</p>
          <p className="mt-1 text-xs font-bold text-text-soft">أيام البرنامج</p>
        </Card>
        <Link to="/trainee/attendance">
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

      <div>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-text-soft">آخر الأخبار</h2>
          <Link to="/trainee/news" className="flex items-center text-xs font-bold text-brand">
            عرض الكل <ChevronLeft size={14} />
          </Link>
        </div>
        <div className="flex flex-col gap-2">
          {urgentNews.map((n) => (
            <Link key={n.id} to={`/trainee/news/${n.id}`} className="flex items-center gap-2 rounded-xl bg-white px-3 py-2.5 text-sm shadow-sm">
              {n.urgent && <span className="h-2 w-2 shrink-0 rounded-full bg-danger" />}
              <span className="truncate font-bold text-text">{n.title}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-gradient-to-l from-accent to-[#ff9a52] p-5 text-center text-white">
        <p className="text-lg font-extrabold">طموحنا عنان السماء 🚀</p>
        <p className="mt-1 text-sm text-white/90">استمر يا بطل، الشارة القادمة قريبة!</p>
      </div>
    </div>
  )
}
