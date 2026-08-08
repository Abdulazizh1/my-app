import { useState } from 'react'
import { Plus, Users } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import StatusChip from '../../components/ui/StatusChip'
import { useDb } from '../../lib/DbContext'
import { formatDate } from '../../lib/format'

const TYPES = ['علمية', 'ترفيهية', 'رياضية', 'ثقافية']
const EMPTY = { title: '', type: TYPES[0], destination: '', date: '', departTime: '08:00', returnTime: '13:00', cost: 0, capacity: 40 }

export default function AdminTrips() {
  const { db, mutate } = useDb()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [rosterTrip, setRosterTrip] = useState(null)

  function set(k, v) {
    setForm((f) => ({ ...f, [k]: v }))
  }

  function create() {
    mutate((d) => {
      d.trips.push({
        id: `trip-${Date.now()}`,
        ...form,
        cost: Number(form.cost),
        capacity: Number(form.capacity),
        staffId: db.staff.find((s) => s.isAdmin)?.id,
        tools: [],
        status: 'upcoming',
      })
      const targets = d.guardians.map((g) => g.id)
      targets.forEach((guardianId) => {
        d.notifications.unshift({
          id: `ntf-${Date.now()}-${guardianId}`,
          userId: guardianId,
          type: 'trip',
          title: 'رحلة جديدة متاحة',
          body: form.title,
          deepLink: '/app/trips',
          read: false,
          createdAt: new Date().toISOString(),
        })
      })
    })
    setOpen(false)
    setForm(EMPTY)
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-text">إدارة الرحلات</h1>
        <Button className="!h-10 !px-4 text-xs" onClick={() => setOpen(true)}>
          <Plus size={14} /> إنشاء رحلة
        </Button>
      </div>

      <div className="mt-5 flex flex-col gap-3">
        {db.trips.map((t) => {
          const approvals = db.tripApprovals.filter((a) => a.tripId === t.id)
          const approved = approvals.filter((a) => a.status === 'approved').length
          return (
            <Card key={t.id} className="gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-extrabold text-text">{t.title}</p>
                  <StatusChip status={t.status} />
                </div>
                <p className="mt-1 text-sm text-text-soft">
                  {t.destination} · {formatDate(t.date)}
                </p>
                <p className="text-xs text-text-soft">
                  {approved}/{t.capacity} مقعد محجوز
                </p>
              </div>
              <Button variant="outline" className="!h-10 shrink-0 !px-4 text-xs" onClick={() => setRosterTrip(t)}>
                <Users size={14} /> كشف الموافقات ({approvals.length})
              </Button>
            </Card>
          )
        })}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="إنشاء رحلة جديدة">
        <div className="flex flex-col gap-3">
          <input placeholder="عنوان الرحلة" value={form.title} onChange={(e) => set('title', e.target.value)} className="input" />
          <select value={form.type} onChange={(e) => set('type', e.target.value)} className="input">
            {TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <input placeholder="الوجهة" value={form.destination} onChange={(e) => set('destination', e.target.value)} className="input" />
          <input type="date" value={form.date} onChange={(e) => set('date', e.target.value)} className="input" />
          <div className="grid grid-cols-2 gap-3">
            <input type="time" value={form.departTime} onChange={(e) => set('departTime', e.target.value)} className="input" />
            <input type="time" value={form.returnTime} onChange={(e) => set('returnTime', e.target.value)} className="input" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input type="number" min="0" placeholder="التكلفة (ريال)" value={form.cost} onChange={(e) => set('cost', e.target.value)} className="input" />
            <input type="number" min="1" placeholder="السعة" value={form.capacity} onChange={(e) => set('capacity', e.target.value)} className="input" />
          </div>
          <Button onClick={create} disabled={!form.title || !form.destination || !form.date}>
            نشر الرحلة
          </Button>
        </div>
      </Modal>

      <Modal open={Boolean(rosterTrip)} onClose={() => setRosterTrip(null)} title={rosterTrip && `كشف موافقات: ${rosterTrip.title}`}>
        <div className="flex flex-col gap-2">
          {rosterTrip &&
            db.tripApprovals
              .filter((a) => a.tripId === rosterTrip.id)
              .map((a) => {
                const trainee = db.trainees.find((t) => t.id === a.traineeId)
                return (
                  <div key={a.id} className="flex items-center justify-between rounded-xl bg-app-bg px-3 py-2 text-sm">
                    <div>
                      <p className="font-bold text-text">{trainee?.name}</p>
                      {a.healthNotes && <p className="text-xs text-text-soft">{a.healthNotes}</p>}
                    </div>
                    <StatusChip status={a.status} />
                  </div>
                )
              })}
          {rosterTrip && db.tripApprovals.filter((a) => a.tripId === rosterTrip.id).length === 0 && (
            <p className="py-6 text-center text-sm text-text-soft">لا توجد موافقات بعد</p>
          )}
        </div>
      </Modal>
    </div>
  )
}
