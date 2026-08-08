import { useMemo, useState } from 'react'
import { LogIn, LogOut, FileUp, Bell } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Modal from '../components/ui/Modal'
import Button from '../components/ui/Button'
import StatusChip from '../components/ui/StatusChip'
import { useDb } from '../lib/DbContext'
import { useActiveTrainee } from '../lib/hooks'
import { useLang } from '../lib/i18n'
import { formatDate, formatTime, todayISO } from '../lib/format'

const STATUS_DOT = { present: '#16A34A', absent: '#DC2626', late: '#F59E0B', excused: '#0B6E5F', holiday: '#94A3B8' }
const FILTERS = [
  { id: 'week', label: 'الأسبوع' },
  { id: 'month', label: 'الشهر' },
  { id: 'program', label: 'الدورة كاملة' },
]

export default function Attendance() {
  const { db, mutate } = useDb()
  const { trainee } = useActiveTrainee()
  const { lang } = useLang()
  const [filter, setFilter] = useState('month')
  const [selectedDate, setSelectedDate] = useState(null)
  const [excuseFor, setExcuseFor] = useState(null)
  const [excuseText, setExcuseText] = useState('')

  const [cursor, setCursor] = useState(() => {
    const d = new Date()
    return { year: d.getFullYear(), month: d.getMonth() }
  })

  const records = useMemo(() => db.attendanceRecords.filter((r) => r.traineeId === trainee?.id), [db, trainee])
  const byDate = useMemo(() => Object.fromEntries(records.map((r) => [r.date, r])), [records])

  const filteredForStats = useMemo(() => {
    const today = todayISO()
    if (filter === 'week') {
      const cutoff = new Date(today)
      cutoff.setDate(cutoff.getDate() - 7)
      return records.filter((r) => new Date(r.date) >= cutoff)
    }
    if (filter === 'month') {
      return records.filter((r) => r.date.startsWith(today.slice(0, 7)))
    }
    return records
  }, [records, filter])

  const stats = useMemo(() => {
    const total = filteredForStats.length
    const present = filteredForStats.filter((r) => r.status === 'present' || r.status === 'late').length
    const absent = filteredForStats.filter((r) => r.status === 'absent').length
    const late = filteredForStats.filter((r) => r.status === 'late').length
    const pct = total ? Math.round((present / total) * 100) : 0
    return { pct, absent, late }
  }, [filteredForStats])

  // Calendar grid
  const firstOfMonth = new Date(cursor.year, cursor.month, 1)
  const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate()
  const leadingBlanks = firstOfMonth.getDay()
  const cells = [...Array(leadingBlanks).fill(null), ...Array(daysInMonth)].map((_, i) =>
    i < leadingBlanks ? null : i - leadingBlanks + 1,
  )
  const monthLabel = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-US', { month: 'long', year: 'numeric' }).format(
    firstOfMonth,
  )

  function isoFor(day) {
    return `${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  }

  const selectedRecord = selectedDate ? byDate[selectedDate] : null

  function submitExcuse() {
    mutate((d) => {
      const rec = d.attendanceRecords.find((r) => r.traineeId === trainee.id && r.date === excuseFor)
      if (rec) {
        rec.status = 'excused'
        rec.excuseReason = excuseText
        rec.excuseStatus = 'قيد الاعتماد'
      }
    })
    setExcuseFor(null)
    setExcuseText('')
    setSelectedDate(null)
  }

  return (
    <div>
      <PageHeader title="الحضور والانصراف" subtitle={trainee?.name} />

      <div className="mb-4 flex gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold ${filter === f.id ? 'bg-brand text-white' : 'bg-white text-text-soft'}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="mb-4 grid grid-cols-3 gap-3">
        <Card className="items-center text-center">
          <p className="text-2xl font-extrabold text-success">{stats.pct}%</p>
          <p className="mt-1 text-xs font-bold text-text-soft">نسبة الحضور</p>
        </Card>
        <Card className="items-center text-center">
          <p className="text-2xl font-extrabold text-danger">{stats.absent}</p>
          <p className="mt-1 text-xs font-bold text-text-soft">أيام غياب</p>
        </Card>
        <Card className="items-center text-center">
          <p className="text-2xl font-extrabold text-warning">{stats.late}</p>
          <p className="mt-1 text-xs font-bold text-text-soft">مرات تأخير</p>
        </Card>
      </div>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <button
            onClick={() => setCursor((c) => (c.month === 0 ? { year: c.year - 1, month: 11 } : { year: c.year, month: c.month - 1 }))}
            className="px-2 font-bold text-text-soft"
          >
            ‹
          </button>
          <p className="font-extrabold text-text">{monthLabel}</p>
          <button
            onClick={() => setCursor((c) => (c.month === 11 ? { year: c.year + 1, month: 0 } : { year: c.year, month: c.month + 1 }))}
            className="px-2 font-bold text-text-soft"
          >
            ›
          </button>
        </div>
        <div className="grid grid-cols-7 gap-y-2 text-center text-[11px] font-bold text-text-soft">
          {['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'].map((d) => (
            <div key={d}>{d}</div>
          ))}
          {cells.map((day, i) => {
            if (!day) return <div key={i} />
            const iso = isoFor(day)
            const rec = byDate[iso]
            const isToday = iso === todayISO()
            return (
              <button
                key={i}
                onClick={() => rec && setSelectedDate(iso)}
                className={`mx-auto flex h-9 w-9 flex-col items-center justify-center rounded-full text-xs font-bold ${
                  isToday ? 'ring-2 ring-accent' : ''
                }`}
                style={rec ? { background: `${STATUS_DOT[rec.status]}22`, color: STATUS_DOT[rec.status] } : { color: '#5B6470' }}
              >
                {day}
              </button>
            )
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-3 border-t border-border pt-3 text-[11px] text-text-soft">
          {Object.entries(STATUS_DOT).map(([k, c]) => (
            <span key={k} className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full" style={{ background: c }} />
              <StatusChip status={k} lang={lang} className="!bg-transparent !px-0 !py-0 font-bold" />
            </span>
          ))}
        </div>
      </Card>

      <div className="mt-5">
        <p className="mb-2 flex items-center gap-1.5 text-sm font-extrabold text-text-soft">
          <Bell size={14} /> آخر التنبيهات المرسلة
        </p>
        <div className="flex flex-col gap-2">
          {records
            .filter((r) => r.status === 'absent' || r.status === 'late')
            .slice(-4)
            .reverse()
            .map((r) => (
              <div key={r.id} className="rounded-xl bg-white px-3 py-2 text-sm shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-text">{formatDate(r.date, lang)}</span>
                  <StatusChip status={r.status} lang={lang} />
                </div>
              </div>
            ))}
        </div>
      </div>

      <Modal open={Boolean(selectedRecord)} onClose={() => setSelectedDate(null)} title={selectedDate && formatDate(selectedDate, lang)}>
        {selectedRecord && (
          <div className="flex flex-col gap-4">
            <StatusChip status={selectedRecord.status} lang={lang} />
            {selectedRecord.checkIn && (
              <div className="flex items-center gap-3 text-sm">
                <LogIn size={16} className="text-success" />
                <span>وقت الدخول: {formatTime(selectedRecord.checkIn, lang)}</span>
              </div>
            )}
            {selectedRecord.checkOut && (
              <div className="flex items-center gap-3 text-sm">
                <LogOut size={16} className="text-accent" />
                <span>وقت الانصراف: {formatTime(selectedRecord.checkOut, lang)}</span>
              </div>
            )}
            {selectedRecord.excuseReason && (
              <div className="rounded-xl bg-brand-tint p-3 text-sm">
                <p className="font-bold text-brand">عذر الغياب ({selectedRecord.excuseStatus})</p>
                <p className="mt-1 text-text-soft">{selectedRecord.excuseReason}</p>
              </div>
            )}
            {selectedRecord.status === 'absent' && !selectedRecord.excuseReason && (
              <Button
                variant="outline"
                onClick={() => {
                  setExcuseFor(selectedRecord.date)
                }}
              >
                <FileUp size={16} /> إرفاق عذر غياب
              </Button>
            )}
          </div>
        )}
      </Modal>

      <Modal open={Boolean(excuseFor)} onClose={() => setExcuseFor(null)} title="إرفاق عذر غياب">
        <textarea
          value={excuseText}
          onChange={(e) => setExcuseText(e.target.value)}
          placeholder="اكتب سبب الغياب أو صف المرفق (تقرير طبي، مبرر مكتوب...)"
          className="h-28 w-full resize-none rounded-xl border border-border p-3 text-sm focus:border-brand focus:outline-none"
        />
        <Button className="mt-4 w-full" disabled={excuseText.trim().length < 5} onClick={submitExcuse}>
          إرسال للاعتماد
        </Button>
      </Modal>
    </div>
  )
}
