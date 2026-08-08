import { useState } from 'react'
import { Coffee, Plus } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import EmptyState from '../../components/ui/EmptyState'
import { useDb } from '../../lib/DbContext'
import { useAuth } from '../../lib/AuthContext'
import { useLang } from '../../lib/i18n'
import { addDays, dayName, formatDateShort, formatTime, startOfWeek, todayISO } from '../../lib/format'

const EMPTY_FORM = { title: '', startTime: '09:00', endTime: '10:00', room: '', tools: '' }

export default function StaffSchedule() {
  const { db, mutate } = useDb()
  const { session } = useAuth()
  const { lang } = useLang()
  const today = todayISO()
  const weekStart = startOfWeek(today)
  const weekDays = [0, 1, 2, 3, 4].map((i) => addDays(weekStart, i))
  const [selectedDay, setSelectedDay] = useState(weekDays.includes(today) ? today : weekDays[0])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)

  const me = db.staff.find((s) => s.id === session.userId)
  const myGroup = db.groups.find((g) => g.staffId === me.id)
  const canAddEvents = me.roleLabel === 'مدرب'

  const daySessions = db.sessions
    .filter((s) => s.date === selectedDay && (s.staffId === me.id || s.groupId === myGroup?.id))
    .sort((a, b) => a.startTime.localeCompare(b.startTime))

  function set(k, v) {
    setForm((f) => ({ ...f, [k]: v }))
  }

  function addEvent() {
    mutate((d) => {
      d.sessions.push({
        id: `sess-${Date.now()}`,
        date: selectedDay,
        title: form.title,
        startTime: form.startTime,
        endTime: form.endTime,
        room: form.room || 'يُحدد لاحقاً',
        isBreak: false,
        groupId: myGroup?.id ?? null,
        staffId: me.id,
        tools: form.tools
          ? form.tools.split('،').map((t) => t.trim()).filter(Boolean)
          : [],
      })
      const traineeIds = myGroup?.traineeIds ?? []
      const guardianIds = new Set(
        traineeIds.flatMap((tid) => d.trainees.find((t) => t.id === tid)?.guardianIds ?? []),
      )
      guardianIds.forEach((guardianId) => {
        d.notifications.unshift({
          id: `ntf-${Date.now()}-${guardianId}`,
          userId: guardianId,
          type: 'news',
          title: 'نشاط جديد في الجدول',
          body: `${form.title} — ${formatTime(form.startTime, lang)}`,
          deepLink: '/app/schedule',
          read: false,
          createdAt: new Date().toISOString(),
        })
      })
    })
    setShowForm(false)
    setForm(EMPTY_FORM)
  }

  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <h1 className="text-xl font-extrabold text-text">جدولي الأسبوعي</h1>
        {canAddEvents && (
          <button onClick={() => setShowForm(true)} className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-white shadow-sm">
            <Plus size={20} />
          </button>
        )}
      </div>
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

      <Modal open={showForm} onClose={() => setShowForm(false)} title={`إضافة نشاط — ${dayName(selectedDay, lang)}`}>
        <div className="flex flex-col gap-3">
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-text-soft">اسم النشاط</span>
            <input value={form.title} onChange={(e) => set('title', e.target.value)} className="input" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-xs font-bold text-text-soft">من الساعة</span>
              <input type="time" value={form.startTime} onChange={(e) => set('startTime', e.target.value)} className="input" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold text-text-soft">إلى الساعة</span>
              <input type="time" value={form.endTime} onChange={(e) => set('endTime', e.target.value)} className="input" />
            </label>
          </div>
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-text-soft">القاعة / الملعب</span>
            <input value={form.room} onChange={(e) => set('room', e.target.value)} className="input" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-text-soft">الأدوات المطلوبة (افصل بفاصلة، اختياري)</span>
            <input value={form.tools} onChange={(e) => set('tools', e.target.value)} className="input" placeholder="حذاء رياضي، زجاجة ماء" />
          </label>
          <Button onClick={addEvent} disabled={!form.title || !form.startTime || !form.endTime}>
            إضافة إلى الجدول
          </Button>
        </div>
      </Modal>
    </div>
  )
}
