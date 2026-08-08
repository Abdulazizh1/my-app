import { useState } from 'react'
import { Plus, Megaphone } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import { useDb } from '../../lib/DbContext'
import { formatDateTime } from '../../lib/format'

const CATEGORIES = ['إعلانات', 'فعاليات', 'أخبار النادي', 'تعاميم عاجلة']
const EMPTY = { title: '', content: '', category: CATEGORIES[0], urgent: false, targetTrack: '' }

export default function AdminNews() {
  const { db, mutate } = useDb()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(EMPTY)

  function set(k, v) {
    setForm((f) => ({ ...f, [k]: v }))
  }

  function publish() {
    mutate((d) => {
      const post = {
        id: `news-${Date.now()}`,
        ...form,
        targetTrack: form.targetTrack || null,
        image: null,
        publishedAt: new Date().toISOString(),
      }
      d.newsPosts.unshift(post)
      const audience = form.targetTrack ? d.trainees.filter((t) => t.trackId === form.targetTrack).flatMap((t) => t.guardianIds) : d.guardians.map((g) => g.id)
      new Set(audience).forEach((guardianId) => {
        d.notifications.unshift({
          id: `ntf-${Date.now()}-${guardianId}`,
          userId: guardianId,
          type: 'news',
          title: form.urgent ? 'تعميم عاجل جديد' : 'خبر جديد',
          body: form.title,
          deepLink: '/app/news',
          read: false,
          createdAt: new Date().toISOString(),
        })
      })
    })
    setOpen(false)
    setForm(EMPTY)
  }

  function broadcast() {
    const text = window.prompt('اكتب نص الإشعار الجماعي الفوري:')
    if (!text) return
    mutate((d) => {
      d.guardians.forEach((g) => {
        d.notifications.unshift({
          id: `ntf-${Date.now()}-${g.id}`,
          userId: g.id,
          type: 'news',
          title: 'إشعار من إدارة النادي',
          body: text,
          deepLink: '/app/notifications',
          read: false,
          createdAt: new Date().toISOString(),
        })
      })
    })
    alert('تم إرسال الإشعار الجماعي لجميع أولياء الأمور.')
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-text">الأخبار والتعاميم</h1>
        <div className="flex gap-2">
          <Button variant="outline" className="!h-10 !px-4 text-xs" onClick={broadcast}>
            <Megaphone size={14} /> إشعار جماعي
          </Button>
          <Button className="!h-10 !px-4 text-xs" onClick={() => setOpen(true)}>
            <Plus size={14} /> نشر خبر
          </Button>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3">
        {db.newsPosts.map((p) => (
          <Card key={p.id}>
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-brand-tint px-3 py-1 text-xs font-bold text-brand">{p.category}</span>
              {p.urgent && <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-danger">عاجل</span>}
            </div>
            <p className="mt-2 font-extrabold text-text">{p.title}</p>
            <p className="mt-1 line-clamp-2 text-sm text-text-soft">{p.content}</p>
            <p className="mt-2 text-xs text-text-soft">{formatDateTime(p.publishedAt)}</p>
          </Card>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="نشر خبر جديد">
        <div className="flex flex-col gap-3">
          <input placeholder="عنوان الخبر" value={form.title} onChange={(e) => set('title', e.target.value)} className="input" />
          <textarea placeholder="المحتوى" value={form.content} onChange={(e) => set('content', e.target.value)} className="input h-24 resize-none py-2" />
          <select value={form.category} onChange={(e) => set('category', e.target.value)} className="input">
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select value={form.targetTrack} onChange={(e) => set('targetTrack', e.target.value)} className="input">
            <option value="">كل الفئات</option>
            {db.tracks.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} فقط
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm font-bold text-text">
            <input type="checkbox" checked={form.urgent} onChange={(e) => set('urgent', e.target.checked)} />
            وسم «عاجل» (يرسل إشعار فوري)
          </label>
          <Button onClick={publish} disabled={!form.title || !form.content}>
            نشر
          </Button>
        </div>
      </Modal>
    </div>
  )
}
