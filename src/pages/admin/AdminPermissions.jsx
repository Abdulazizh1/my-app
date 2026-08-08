import { useMemo, useState } from 'react'
import { Check, X, QrCode as QrIcon } from 'lucide-react'
import Card from '../../components/ui/Card'
import StatusChip from '../../components/ui/StatusChip'
import Modal from '../../components/ui/Modal'
import Button from '../../components/ui/Button'
import { useDb } from '../../lib/DbContext'
import { formatDate, formatDateTime, formatTime } from '../../lib/format'

const TABS = ['الكل', 'pending', 'approved', 'rejected', 'executed', 'cancelled']
const TAB_LABEL = { الكل: 'الكل', pending: 'قيد المراجعة', approved: 'معتمد', rejected: 'مرفوض', executed: 'منفّذ', cancelled: 'ملغى' }

function randomCode() {
  return Array.from({ length: 8 }, () => Math.floor(Math.random() * 36).toString(36)).join('').toUpperCase()
}

export default function AdminPermissions() {
  const { db, mutate } = useDb()
  const [tab, setTab] = useState('pending')
  const [rejecting, setRejecting] = useState(null)
  const [rejectReason, setRejectReason] = useState('')

  const requests = useMemo(() => {
    const list = [...db.permissionRequests].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    return tab === 'الكل' ? list : list.filter((r) => r.status === tab)
  }, [db, tab])

  function approve(r) {
    mutate((d) => {
      const req = d.permissionRequests.find((x) => x.id === r.id)
      req.status = 'approved'
      req.qrCode = randomCode()
      req.qrExpiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString()
      req.auditTrail.push({ action: 'اعتماد الطلب', by: 'أ. نورة القحطاني (الإدارة)', at: new Date().toISOString() })
      d.notifications.unshift({
        id: `ntf-${Date.now()}`,
        userId: req.guardianId,
        type: 'permission',
        title: 'تم اعتماد طلب الاستئذان',
        body: `${req.type} — يمكنك الآن عرض رمز التحقق`,
        deepLink: '/app/permissions',
        read: false,
        createdAt: new Date().toISOString(),
      })
    })
  }

  function reject() {
    mutate((d) => {
      const req = d.permissionRequests.find((x) => x.id === rejecting.id)
      req.status = 'rejected'
      req.rejectReason = rejectReason
      req.auditTrail.push({ action: 'رفض الطلب', by: 'أ. نورة القحطاني (الإدارة)', at: new Date().toISOString() })
      d.notifications.unshift({
        id: `ntf-${Date.now()}`,
        userId: req.guardianId,
        type: 'permission',
        title: 'تم رفض طلب الاستئذان',
        body: rejectReason,
        deepLink: '/app/permissions',
        read: false,
        createdAt: new Date().toISOString(),
      })
    })
    setRejecting(null)
    setRejectReason('')
  }

  function executeHandoff(r) {
    mutate((d) => {
      const req = d.permissionRequests.find((x) => x.id === r.id)
      req.status = 'executed'
      req.auditTrail.push({ action: 'تسليم المتدرب', by: 'أمن البوابة', at: new Date().toISOString() })
      d.notifications.unshift({
        id: `ntf-${Date.now()}`,
        userId: req.guardianId,
        type: 'permission',
        title: 'تم تسليم المتدرب',
        body: 'تم تسليم المتدرب بنجاح عند البوابة',
        deepLink: '/app/permissions',
        read: false,
        createdAt: new Date().toISOString(),
      })
    })
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-text">طلبات الاستئذان</h1>

      <div className="mt-4 mb-4 flex flex-wrap gap-2">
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

      <div className="flex flex-col gap-3">
        {requests.length === 0 && <p className="py-10 text-center text-sm text-text-soft">لا توجد طلبات</p>}
        {requests.map((r) => {
          const trainee = db.trainees.find((t) => t.id === r.traineeId)
          const guardian = db.guardians.find((g) => g.id === r.guardianId)
          return (
            <Card key={r.id} className="gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-extrabold text-text">{trainee?.name}</p>
                  <StatusChip status={r.status} />
                </div>
                <p className="mt-1 text-sm text-text-soft">
                  {r.type} · {formatDate(r.fromDate)} · {formatTime(r.time)}
                </p>
                <p className="text-xs text-text-soft">ولي الأمر: {guardian?.name} · {r.reason}</p>
                {r.status === 'rejected' && <p className="text-xs font-bold text-danger">سبب الرفض: {r.rejectReason}</p>}
                {r.status === 'approved' && r.qrCode && (
                  <p className="mt-1 flex items-center gap-1 text-xs font-bold text-brand">
                    <QrIcon size={12} /> رمز التحقق: {r.qrCode} — صالح حتى {formatDateTime(r.qrExpiresAt)}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 gap-2">
                {r.status === 'pending' && (
                  <>
                    <Button variant="primary" className="!h-10 !px-4 text-xs" onClick={() => approve(r)}>
                      <Check size={14} /> اعتماد
                    </Button>
                    <Button variant="danger" className="!h-10 !px-4 text-xs" onClick={() => setRejecting(r)}>
                      <X size={14} /> رفض
                    </Button>
                  </>
                )}
                {r.status === 'approved' && (
                  <Button variant="outline" className="!h-10 !px-4 text-xs" onClick={() => executeHandoff(r)}>
                    تأكيد التسليم عند البوابة
                  </Button>
                )}
              </div>
            </Card>
          )
        })}
      </div>

      <Modal open={Boolean(rejecting)} onClose={() => setRejecting(null)} title="سبب الرفض">
        <textarea
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          className="input h-24 resize-none py-2"
          placeholder="اكتب سبب الرفض ليظهر لولي الأمر"
        />
        <Button variant="danger" className="mt-4 w-full" disabled={rejectReason.trim().length < 3} onClick={reject}>
          تأكيد الرفض
        </Button>
      </Modal>
    </div>
  )
}
