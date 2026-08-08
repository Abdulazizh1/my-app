import { useState } from 'react'
import { Coffee, MapPin, User, Wrench, LayoutGrid, ListChecks } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Modal from '../components/ui/Modal'
import EmptyState from '../components/ui/EmptyState'
import { useDb } from '../lib/DbContext'
import { useActiveTrainee } from '../lib/hooks'
import { useLang } from '../lib/i18n'
import { addDays, dayName, formatDateShort, formatTime, startOfWeek, todayISO } from '../lib/format'

export default function Schedule() {
  const { db } = useDb()
  const { group } = useActiveTrainee()
  const { lang } = useLang()
  const today = todayISO()
  const weekStart = startOfWeek(today)
  const weekDays = [0, 1, 2, 3, 4].map((i) => addDays(weekStart, i))

  const [selectedDay, setSelectedDay] = useState(weekDays.includes(today) ? today : weekDays[0])
  const [view, setView] = useState('day')
  const [activeSession, setActiveSession] = useState(null)

  const sessionsFor = (date) =>
    db.sessions
      .filter((s) => s.date === date && (!s.groupId || s.groupId === group?.id))
      .sort((a, b) => a.startTime.localeCompare(b.startTime))

  const daySessions = sessionsFor(selectedDay)

  return (
    <div>
      <PageHeader
        title="الجدول"
        subtitle={group?.name}
        action={
          <button
            onClick={() => setView((v) => (v === 'day' ? 'week' : 'day'))}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm"
          >
            {view === 'day' ? <LayoutGrid size={18} /> : <ListChecks size={18} />}
          </button>
        }
      />

      {view === 'day' && (
        <>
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
                <button key={s.id} onClick={() => !s.isBreak && setActiveSession(s)} className="text-start">
                  <Card
                    className={`flex-row items-center gap-3 ${s.isBreak ? 'bg-brand-tint' : ''}`}
                  >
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
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {view === 'week' && (
        <div className="flex flex-col gap-4">
          {weekDays.map((d) => (
            <div key={d}>
              <p className="mb-2 text-sm font-extrabold text-text-soft">
                {dayName(d, lang)} · {formatDateShort(d, lang)}
              </p>
              <div className="flex flex-col gap-2">
                {sessionsFor(d).map((s) => (
                  <button key={s.id} onClick={() => !s.isBreak && setActiveSession(s)} className="text-start">
                    <div className={`flex items-center justify-between rounded-xl px-3 py-2 text-sm ${s.isBreak ? 'bg-brand-tint' : 'bg-white shadow-sm'}`}>
                      <span className="font-bold text-text">{s.title}</span>
                      <span className="text-xs text-text-soft">{formatTime(s.startTime, lang)}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={Boolean(activeSession)} onClose={() => setActiveSession(null)} title={activeSession?.title}>
        {activeSession && (
          <div className="flex flex-col gap-3 text-sm">
            <Row icon={MapPin} label="القاعة / الملعب" value={activeSession.room} />
            <Row
              icon={User}
              label="المشرف"
              value={db.staff.find((s) => s.id === activeSession.staffId)?.name ?? '—'}
            />
            <Row
              icon={Wrench}
              label="الأدوات المطلوبة"
              value={activeSession.tools?.length ? activeSession.tools.join('، ') : 'لا توجد أدوات خاصة'}
            />
          </div>
        )}
      </Modal>
    </div>
  )
}

function Row({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand">
        <Icon size={15} />
      </div>
      <div>
        <p className="text-xs font-bold text-text-soft">{label}</p>
        <p className="font-bold text-text">{value}</p>
      </div>
    </div>
  )
}
