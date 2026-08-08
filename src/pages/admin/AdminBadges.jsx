import { useState } from 'react'
import { Award, ShieldCheck, Star, Users, Sparkles, BookOpen, Trophy, Plus } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import { useDb } from '../../lib/DbContext'
import { formatDate } from '../../lib/format'

const ICONS = { ShieldCheck, Star, Users, Sparkles, BookOpen, Trophy }

export default function AdminBadges() {
  const { db, mutate } = useDb()
  const [open, setOpen] = useState(false)
  const [traineeId, setTraineeId] = useState('')
  const [badgeId, setBadgeId] = useState('')
  const [reason, setReason] = useState('')

  const awards = [...db.badgeAwards].sort((a, b) => new Date(b.awardedAt) - new Date(a.awardedAt))

  function grant() {
    mutate((d) => {
      d.badgeAwards.unshift({
        id: `award-${Date.now()}`,
        badgeId,
        traineeId,
        reason,
        awardedAt: new Date().toISOString().slice(0, 10),
        period: 'الأسبوع الحالي',
      })
      const trainee = d.trainees.find((t) => t.id === traineeId)
      trainee.guardianIds.forEach((guardianId) => {
        d.notifications.unshift({
          id: `ntf-${Date.now()}-${guardianId}`,
          userId: guardianId,
          type: 'badge',
          title: `وسام جديد لـ${trainee.name} 🎉`,
          body: db.badges.find((b) => b.id === badgeId)?.name,
          deepLink: '/app/honor-board',
          read: false,
          createdAt: new Date().toISOString(),
        })
      })
    })
    setOpen(false)
    setTraineeId('')
    setBadgeId('')
    setReason('')
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-text">الأوسمة</h1>
        <Button className="!h-10 !px-4 text-xs" onClick={() => setOpen(true)}>
          <Plus size={14} /> منح وسام
        </Button>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3">
        {db.badges.map((b) => {
          const Icon = ICONS[b.icon] ?? Award
          const count = db.badgeAwards.filter((a) => a.badgeId === b.id).length
          return (
            <Card key={b.id} className="items-center gap-2 text-center">
              <div
                className="flex h-14 w-14 items-center justify-center rounded-full shadow-[0_8px_18px_-6px_rgba(0,0,0,0.35)]"
                style={{ background: `linear-gradient(155deg, ${b.color}f2, ${b.color})` }}
              >
                <Icon size={26} color="white" />
              </div>
              <p className="text-sm font-extrabold text-text">{b.name}</p>
              <p className="text-xs text-text-soft">مُنح {count} مرة</p>
            </Card>
          )
        })}
      </div>

      <h2 className="mb-2 mt-6 text-sm font-extrabold text-text-soft">آخر الأوسمة الممنوحة</h2>
      <div className="flex flex-col gap-2">
        {awards.map((a) => {
          const trainee = db.trainees.find((t) => t.id === a.traineeId)
          const badge = db.badges.find((b) => b.id === a.badgeId)
          return (
            <Card key={a.id} className="flex-row items-center justify-between">
              <div>
                <p className="font-bold text-text">
                  {trainee?.name} — {badge?.name}
                </p>
                <p className="text-xs text-text-soft">{a.reason}</p>
              </div>
              <span className="text-xs text-text-soft">{formatDate(a.awardedAt)}</span>
            </Card>
          )
        })}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="منح وسام جديد">
        <div className="flex flex-col gap-3">
          <select value={traineeId} onChange={(e) => setTraineeId(e.target.value)} className="input">
            <option value="">اختر المتدرب</option>
            {db.trainees.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <select value={badgeId} onChange={(e) => setBadgeId(e.target.value)} className="input">
            <option value="">اختر الوسام</option>
            {db.badges.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          <textarea placeholder="سبب التكريم" value={reason} onChange={(e) => setReason(e.target.value)} className="input h-20 resize-none py-2" />
          <Button onClick={grant} disabled={!traineeId || !badgeId || !reason}>
            منح الوسام
          </Button>
        </div>
      </Modal>
    </div>
  )
}
