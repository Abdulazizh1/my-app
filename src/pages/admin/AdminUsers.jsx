import { useState } from 'react'
import { Plus, Upload } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import Avatar from '../../components/ui/Avatar'
import { useDb } from '../../lib/DbContext'

const TABS = ['guardians', 'trainees', 'staff']
const TAB_LABEL = { guardians: 'أولياء الأمور', trainees: 'المتدربون', staff: 'المشرفون' }

export default function AdminUsers() {
  const { db, mutate } = useDb()
  const [tab, setTab] = useState('trainees')
  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '' })

  function set(k, v) {
    setForm((f) => ({ ...f, [k]: v }))
  }

  function addGuardian() {
    mutate((d) => {
      d.guardians.push({
        id: `g-${Date.now()}`,
        name: form.name,
        nameEn: form.name,
        phone: form.phone,
        email: '',
        relation: 'ولي الأمر',
        traineeIds: [],
        privacy: { publishInHonorBoard: true, notifyAttendance: true, notifySms: true },
      })
    })
    setAddOpen(false)
    setForm({ name: '', phone: '' })
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-text">إدارة المستخدمين</h1>
        <div className="flex gap-2">
          <Button variant="outline" className="!h-10 !px-4 text-xs" onClick={() => alert('يدعم النظام استيراد ملف Excel يحتوي بيانات المتدربين وأولياء الأمور دفعة واحدة.')}>
            <Upload size={14} /> استيراد Excel
          </Button>
          {tab === 'guardians' && (
            <Button className="!h-10 !px-4 text-xs" onClick={() => setAddOpen(true)}>
              <Plus size={14} /> إضافة
            </Button>
          )}
        </div>
      </div>

      <div className="mt-4 mb-4 flex gap-2">
        {TABS.map((tb) => (
          <button
            key={tb}
            onClick={() => setTab(tb)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold ${tab === tb ? 'bg-brand text-white' : 'bg-white text-text-soft'}`}
          >
            {TAB_LABEL[tb]}
          </button>
        ))}
      </div>

      {tab === 'guardians' && (
        <div className="flex flex-col gap-2">
          {db.guardians.map((g) => (
            <Card key={g.id} className="flex-row items-center gap-3">
              <Avatar name={g.name} color="#0B6E5F" size={40} />
              <div className="min-w-0 flex-1">
                <p className="font-extrabold text-text">{g.name}</p>
                <p className="text-xs text-text-soft" dir="ltr">
                  {g.phone}
                </p>
              </div>
              <span className="text-xs text-text-soft">{g.traineeIds.length} متدرب</span>
            </Card>
          ))}
        </div>
      )}

      {tab === 'trainees' && (
        <div className="flex flex-col gap-2">
          {db.trainees.map((t) => {
            const track = db.tracks.find((tr) => tr.id === t.trackId)
            const group = db.groups.find((gr) => gr.id === t.groupId)
            return (
              <Card key={t.id} className="flex-row items-center gap-3">
                <Avatar name={t.name} color={t.color} size={40} />
                <div className="min-w-0 flex-1">
                  <p className="font-extrabold text-text">{t.name}</p>
                  <p className="text-xs text-text-soft">
                    {track?.name} · {group?.name}
                  </p>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {tab === 'staff' && (
        <div className="flex flex-col gap-2">
          {db.staff.map((s) => (
            <Card key={s.id} className="flex-row items-center gap-3">
              <Avatar name={s.name} color={s.avatarColor} size={40} />
              <div className="min-w-0 flex-1">
                <p className="font-extrabold text-text">{s.name}</p>
                <p className="text-xs text-text-soft">{s.specialty}</p>
              </div>
              {s.isAdmin && <span className="rounded-full bg-brand-tint px-2.5 py-1 text-[11px] font-bold text-brand">إدارة</span>}
            </Card>
          ))}
        </div>
      )}

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="إضافة ولي أمر">
        <div className="flex flex-col gap-3">
          <input placeholder="الاسم الكامل" value={form.name} onChange={(e) => set('name', e.target.value)} className="input" />
          <input placeholder="رقم الجوال" dir="ltr" value={form.phone} onChange={(e) => set('phone', e.target.value)} className="input" />
          <Button onClick={addGuardian} disabled={!form.name || !form.phone}>
            حفظ
          </Button>
        </div>
      </Modal>
    </div>
  )
}
