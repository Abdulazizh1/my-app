import { useMemo, useState } from 'react'
import { Plus, Phone, Video, Users as UsersIcon, X } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Modal from '../components/ui/Modal'
import Button from '../components/ui/Button'
import StatusChip from '../components/ui/StatusChip'
import EmptyState from '../components/ui/EmptyState'
import Avatar from '../components/ui/Avatar'
import { useDb } from '../lib/DbContext'
import { useActiveTrainee } from '../lib/hooks'
import { useLang } from '../lib/i18n'
import { addDays, dayName, formatDate, formatTime, todayISO } from '../lib/format'

const SLOTS = ['09:00', '10:00', '11:00', '12:00']
const TYPE_ICON = { حضوري: UsersIcon, هاتفي: Phone, مرئي: Video }

export default function Appointments() {
  const { db, mutate } = useDb()
  const { trainee, guardian } = useActiveTrainee()
  const { lang } = useLang()
  const [showForm, setShowForm] = useState(false)
  const [staffId, setStaffId] = useState('')
  const [date, setDate] = useState('')
  const [slot, setSlot] = useState('')
  const [type, setType] = useState('حضوري')
  const [reason, setReason] = useState('')
  const [detail, setDetail] = useState(null)

  const eligibleStaff = useMemo(
    () => db.staff.filter((s) => !s.isAdmin && (s.trackId === trainee?.trackId || s.id === trainee?.groupId)),
    [db, trainee],
  )

  const upcomingDays = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => addDays(todayISO(), i + 1)).filter((d) => {
        const dow = new Date(d + 'T00:00:00').getDay()
        return dow >= 0 && dow <= 4
      }),
    [],
  )

  const takenSlots = useMemo(
    () => new Set(db.appointments.filter((a) => a.staffId === staffId && a.date === date && a.status !== 'cancelled').map((a) => a.slot)),
    [db, staffId, date],
  )

  const myAppointments = useMemo(
    () =>
      db.appointments
        .filter((a) => a.guardianId === guardian?.id)
        .sort((a, b) => new Date(`${b.date}T${b.slot}`) - new Date(`${a.date}T${a.slot}`)),
    [db, guardian],
  )

  function submit() {
    if (!staffId || !date || !slot || reason.trim().length < 3) return
    mutate((d) => {
      d.appointments.push({
        id: `apt-${Date.now()}`,
        guardianId: guardian.id,
        staffId,
        traineeId: trainee.id,
        date,
        slot,
        type,
        reason,
        status: 'confirmed',
        summary: null,
      })
    })
    setShowForm(false)
    setStaffId('')
    setDate('')
    setSlot('')
    setReason('')
  }

  function cancel(id) {
    mutate((d) => {
      const a = d.appointments.find((x) => x.id === id)
      if (a) a.status = 'cancelled'
    })
    setDetail(null)
  }

  function canCancel(a) {
    return a.status === 'confirmed' && new Date(`${a.date}T${a.slot}`).getTime() - Date.now() > 6 * 3600 * 1000
  }

  return (
    <div>
      <PageHeader
        title="حجز موعد"
        subtitle="مع المشرف أو الإدارة"
        action={
          <button onClick={() => setShowForm(true)} className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-white shadow-sm">
            <Plus size={20} />
          </button>
        }
      />

      {myAppointments.length === 0 ? (
        <EmptyState icon={UsersIcon} title="لا توجد مواعيد محجوزة" />
      ) : (
        <div className="flex flex-col gap-3">
          {myAppointments.map((a) => {
            const staff = db.staff.find((s) => s.id === a.staffId)
            const Icon = TYPE_ICON[a.type] ?? UsersIcon
            return (
              <button key={a.id} onClick={() => setDetail(a)} className="text-start">
                <Card className="flex-row items-center gap-3">
                  <Avatar name={staff?.name} color={staff?.avatarColor} size={44} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-extrabold text-text">{staff?.name}</p>
                    <p className="text-xs text-text-soft">
                      {formatDate(a.date, lang)} · {formatTime(a.slot, lang)}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <StatusChip status={a.status} lang={lang} />
                    <Icon size={14} className="text-text-soft" />
                  </div>
                </Card>
              </button>
            )
          })}
        </div>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title="حجز موعد جديد">
        <div className="flex flex-col gap-4">
          <div>
            <p className="mb-2 text-xs font-bold text-text-soft">اختر المشرف</p>
            <div className="flex flex-col gap-2">
              {eligibleStaff.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setStaffId(s.id)}
                  className={`flex items-center gap-3 rounded-xl border-2 p-3 text-start ${staffId === s.id ? 'border-brand bg-brand-tint' : 'border-border'}`}
                >
                  <Avatar name={s.name} color={s.avatarColor} size={36} />
                  <div>
                    <p className="text-sm font-extrabold text-text">{s.name}</p>
                    <p className="text-xs text-text-soft">{s.specialty}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {staffId && (
            <div>
              <p className="mb-2 text-xs font-bold text-text-soft">اختر اليوم</p>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {upcomingDays.map((d) => (
                  <button
                    key={d}
                    onClick={() => {
                      setDate(d)
                      setSlot('')
                    }}
                    className={`min-w-[56px] rounded-xl px-2 py-2 text-center text-xs font-bold ${date === d ? 'bg-brand text-white' : 'bg-black/5 text-text-soft'}`}
                  >
                    {dayName(d, lang)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {date && (
            <div>
              <p className="mb-2 text-xs font-bold text-text-soft">الوقت المتاح</p>
              <div className="flex flex-wrap gap-2">
                {SLOTS.map((s) => (
                  <button
                    key={s}
                    disabled={takenSlots.has(s)}
                    onClick={() => setSlot(s)}
                    className={`rounded-xl px-4 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-30 ${
                      slot === s ? 'bg-brand text-white' : 'bg-black/5 text-text-soft'
                    }`}
                  >
                    {formatTime(s, lang)}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="mb-2 text-xs font-bold text-text-soft">نوع الموعد</p>
            <div className="flex gap-2">
              {Object.keys(TYPE_ICON).map((tp) => (
                <button
                  key={tp}
                  onClick={() => setType(tp)}
                  className={`rounded-xl px-4 py-2 text-sm font-bold ${type === tp ? 'bg-brand text-white' : 'bg-black/5 text-text-soft'}`}
                >
                  {tp}
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <span className="mb-1 block text-xs font-bold text-text-soft">سبب الموعد</span>
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} className="input h-20 resize-none py-2" />
          </label>

          <Button onClick={submit} disabled={!staffId || !date || !slot || reason.trim().length < 3}>
            تأكيد الحجز
          </Button>
        </div>
      </Modal>

      <Modal open={Boolean(detail)} onClose={() => setDetail(null)} title="تفاصيل الموعد">
        {detail && (
          <div className="flex flex-col gap-3 text-sm">
            <StatusChip status={detail.status} lang={lang} />
            <p>
              <span className="font-bold text-text-soft">المشرف: </span>
              {db.staff.find((s) => s.id === detail.staffId)?.name}
            </p>
            <p>
              <span className="font-bold text-text-soft">الموعد: </span>
              {formatDate(detail.date, lang)} · {formatTime(detail.slot, lang)}
            </p>
            <p>
              <span className="font-bold text-text-soft">السبب: </span>
              {detail.reason}
            </p>
            {detail.summary && (
              <div className="rounded-xl bg-brand-tint p-3">
                <p className="font-bold text-brand">ملخص اللقاء</p>
                <p className="mt-1 text-text-soft">{detail.summary}</p>
              </div>
            )}
            {canCancel(detail) && (
              <Button variant="danger" onClick={() => cancel(detail.id)}>
                <X size={16} /> إلغاء الموعد
              </Button>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
