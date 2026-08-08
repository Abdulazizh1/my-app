import { useState } from 'react'
import { Coffee } from 'lucide-react'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import { useDb } from '../../lib/DbContext'
import { useAuth } from '../../lib/AuthContext'
import { useLang } from '../../lib/i18n'
import { addDays, dayName, formatDateShort, formatTime, startOfWeek, todayISO } from '../../lib/format'

export default function StaffSchedule() {
  const { db } = useDb()
  const { session } = useAuth()
  const { lang } = useLang()
  const today = todayISO()
  const weekStart = startOfWeek(today)
  const weekDays = [0, 1, 2, 3, 4].map((i) => addDays(weekStart, i))
  const [selectedDay, setSelectedDay] = useState(weekDays.includes(today) ? today : weekDays[0])

  const me = db.staff.find((s) => s.id === session.userId)
  const myGroup = db.groups.find((g) => g.staffId === me.id)

  const daySessions = db.sessions
    .filter((s) => s.date === selectedDay && (s.staffId === me.id || s.groupId === myGroup?.id))
    .sort((a, b) => a.startTime.localeCompare(b.startTime))

  return (
    <div>
      <h1 className="mb-1 text-xl font-extrabold text-text">جدولي الأسبوعي</h1>
      <p className="mb-4 text-sm text-text-soft">{myGroup?.name}</p>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {weekDays.map((d) => (
          <button
            key={d}
            onClick={() => setSelectedDay(d)}
            className={`flex min-w-[64px] flex-col items-center rounded-2xl px-3 py-2 text-sm font-bold transition-colors ${
              d === selectedDay ? 'bg-brand text-white' : 'bg-white text-text-soft'
            } ${d === today ? 'ring-2 ring-accent' : ''}`}
          >
            <span>{dayName(d, lang)}</span>
            <span className="text-xs opacity-80">{formatDateShort(d, lang)}</span>
          </button>
        ))}
      </div>

      {daySessions.length === 0 ? (
        <EmptyState icon={Coffee} title="لا توجد أنشطة في هذا اليوم" />
      ) : (
        <div className="flex flex-col gap-3">
          {daySessions.map((s) => (
            <Card key={s.id} className={`flex-row items-center gap-3 ${s.isBreak ? 'bg-brand-tint' : ''}`}>
              <div className="w-16 shrink-0 text-center">
                <p className="text-xs font-extrabold text-brand">{formatTime(s.startTime, lang)}</p>
                <p className="text-[10px] text-text-soft">{formatTime(s.endTime, lang)}</p>
              </div>
              <div className="h-10 w-px bg-border" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-extrabold text-text">{s.title}</p>
                {!s.isBreak && <p className="truncate text-xs text-text-soft">{s.room}</p>}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
