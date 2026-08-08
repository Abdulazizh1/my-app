import { useState } from 'react'
import { ChevronRight, ChevronLeft, Lock, Save } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import { useDb } from '../../lib/DbContext'
import { useAuth } from '../../lib/AuthContext'
import { useLang } from '../../lib/i18n'
import { addDays, dayName, formatDate, todayISO } from '../../lib/format'

const STATUSES = [
  { id: 'present', label: 'حاضر', color: '#16A34A' },
  { id: 'late', label: 'متأخر', color: '#F59E0B' },
  { id: 'absent', label: 'غائب', color: '#DC2626' },
  { id: 'excused', label: 'مستأذن', color: '#0B6E5F' },
]

export default function StaffAttendance() {
  const { db, mutate } = useDb()
  const { session } = useAuth()
  const { lang } = useLang()
  const today = todayISO()
  const [date, setDate] = useState(today)
  const [draft, setDraft] = useState({})
  const [saved, setSaved] = useState(false)

  const me = db.staff.find((s) => s.id === session.userId)
  const myGroup = db.groups.find((g) => g.staffId === me.id)
  const roster = myGroup ? db.trainees.filter((t) => myGroup.traineeIds.includes(t.id)) : []

  const existingByTrainee = {}
  db.attendanceRecords
    .filter((r) => r.date === date && roster.some((t) => t.id === r.traineeId))
    .forEach((r) => (existingByTrainee[r.traineeId] = r))

  const daysSinceDate = Math.round((new Date(today) - new Date(date)) / (1000 * 60 * 60 * 24))
  const locked = daysSinceDate > 2 // supervisors can only edit up to 48h back; older needs admin

  function statusFor(traineeId) {
    return draft[traineeId] ?? existingByTrainee[traineeId]?.status ?? null
  }

  function setStatus(traineeId, status) {
    if (locked) return
    setDraft((d) => ({ ...d, [traineeId]: status }))
    setSaved(false)
  }

  function save() {
    const now = new Date()
    const nowTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    mutate((d) => {
      for (const [traineeId, status] of Object.entries(draft)) {
        const existing = d.attendanceRecords.find((r) => r.traineeId === traineeId && r.date === date)
        const isNew = !existing
        if (existing) {
          existing.status = status
          existing.recordedBy = me.id
          if ((status === 'present' || status === 'late') && !existing.checkIn) existing.checkIn = nowTime
        } else {
          d.attendanceRecords.push({
            id: `att-${Date.now()}-${traineeId}`,
            traineeId,
            date,
            status,
            checkIn: status === 'present' || status === 'late' ? nowTime : null,
            checkOut: null,
            recordedBy: me.id,
          })
        }
        if (isNew) {
          const trainee = d.trainees.find((t) => t.id === traineeId)
          trainee.guardianIds.forEach((guardianId) => {
            const guardian = d.guardians.find((g) => g.id === guardianId)
            if (!guardian?.privacy?.notifyAttendance) return
            const titles = {
              present: `وصل ${trainee.name} إلى النادي`,
              late: `تسجيل تأخر — ${trainee.name}`,
              absent: `تسجيل غياب — ${trainee.name}`,
              excused: `تسجيل استئذان — ${trainee.name}`,
            }
            d.notifications.unshift({
              id: `ntf-${Date.now()}-${guardianId}`,
              userId: guardianId,
              type: 'attendance',
              title: titles[status],
              body: date === today ? `الساعة ${nowTime}` : formatDate(date, lang),
              deepLink: '/app/attendance',
              read: false,
              createdAt: new Date().toISOString(),
            })
          })
        }
      }
    })
    setDraft({})
    setSaved(true)
  }

  return (
    <div>
      <h1 className="mb-1 text-xl font-extrabold text-text">رصد الحضور</h1>
      <p className="mb-4 text-sm text-text-soft">{myGroup?.name}</p>

      <div className="mb-4 flex items-center justify-between rounded-2xl bg-white p-3 shadow-sm">
        <button onClick={() => setDate((d) => addDays(d, -1))} className="flex h-9 w-9 items-center justify-center rounded-full bg-black/5">
          <ChevronRight size={16} />
        </button>
        <div className="text-center">
          <p className="text-sm font-extrabold text-text">{dayName(date, lang)}</p>
          <p className="text-xs text-text-soft">{formatDate(date, lang)}</p>
        </div>
        <button
          onClick={() => setDate((d) => (d < today ? addDays(d, 1) : d))}
          disabled={date >= today}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-black/5 disabled:opacity-30"
        >
          <ChevronLeft size={16} />
        </button>
      </div>

      {locked && (
        <div className="mb-4 flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-bold text-warning">
          <Lock size={14} /> لا يمكن تعديل سجل مضى عليه أكثر من 48 ساعة إلا عبر الإدارة
        </div>
      )}

      <div className="flex flex-col gap-3">
        {roster.map((t) => {
          const current = statusFor(t.id)
          return (
            <Card key={t.id}>
              <p className="mb-2 font-extrabold text-text">{t.name}</p>
              <div className="grid grid-cols-4 gap-2">
                {STATUSES.map((s) => (
                  <button
                    key={s.id}
                    disabled={locked}
                    onClick={() => setStatus(t.id, s.id)}
                    className="rounded-xl py-2 text-[11px] font-bold transition-colors disabled:opacity-40"
                    style={
                      current === s.id
                        ? { background: s.color, color: 'white' }
                        : { background: '#F1F5F9', color: '#5B6470' }
                    }
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </Card>
          )
        })}
      </div>

      {!locked && (
        <Button className="mt-5 w-full" disabled={Object.keys(draft).length === 0} onClick={save}>
          <Save size={16} /> حفظ الحضور
        </Button>
      )}
      {saved && <p className="mt-3 text-center text-sm font-bold text-success">تم حفظ الحضور وإشعار أولياء الأمور ✓</p>}
    </div>
  )
}
