import { useMemo, useState } from 'react'
import { Plus, QrCode, History, Ban } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Modal from '../components/ui/Modal'
import Button from '../components/ui/Button'
import StatusChip from '../components/ui/StatusChip'
import EmptyState from '../components/ui/EmptyState'
import { useDb } from '../lib/DbContext'
import { useActiveTrainee } from '../lib/hooks'
import { useLang } from '../lib/i18n'
import { formatDate, formatDateTime, formatTime, todayISO } from '../lib/format'

const TYPES = ['انصراف مبكر', 'تأخر في الحضور', 'غياب يوم كامل', 'إذن مؤقت والعودة']

const EMPTY_FORM = {
  type: TYPES[0],
  fromDate: todayISO(),
  toDate: todayISO(),
  time: '12:00',
  reason: '',
  receiverName: '',
  receiverRelation: '',
  receiverId: '',
}

export default function Permissions() {
  const { db, mutate } = useDb()
  const { trainee, guardian } = useActiveTrainee()
  const { lang } = useLang()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [detail, setDetail] = useState(null)

  const requests = useMemo(
    () =>
      db.permissionRequests
        .filter((r) => r.traineeId === trainee?.id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [db, trainee],
  )

  function set(key, val) {
    setForm((f) => ({ ...f, [key]: val }))
  }

  function submit() {
    if (form.reason.trim().length < 10) return setFormError('السبب يجب ألا يقل عن 10 أحرف.')
    if (form.type === 'انصراف مبكر' && (!form.receiverName || !form.receiverId)) {
      return setFormError('اسم المستلم ورقم الهوية إلزاميان عند الانصراف المبكر.')
    }
    setFormError('')
    mutate((d) => {
      d.permissionRequests.push({
        id: `perm-${Date.now()}`,
        traineeId: trainee.id,
        guardianId: guardian.id,
        ...form,
        status: 'pending',
        rejectReason: null,
        qrCode: null,
        qrExpiresAt: null,
        createdAt: new Date().toISOString(),
        auditTrail: [{ action: 'إنشاء الطلب', by: `${guardian.name} (ولي الأمر)`, at: new Date().toISOString() }],
      })
      d.notifications.unshift({
        id: `ntf-${Date.now()}`,
        userId: db.staff.find((s) => s.isAdmin)?.id,
        type: 'permission',
        title: 'طلب استئذان جديد',
        body: `${trainee.name} — ${form.type}`,
        deepLink: '/admin/permissions',
        read: false,
        createdAt: new Date().toISOString(),
      })
    })
    setShowForm(false)
    setForm(EMPTY_FORM)
  }

  function cancelRequest(id) {
    mutate((d) => {
      const r = d.permissionRequests.find((x) => x.id === id)
      if (r) {
        r.status = 'cancelled'
        r.auditTrail.push({ action: 'إلغاء الطلب', by: `${guardian.name} (ولي الأمر)`, at: new Date().toISOString() })
      }
    })
    setDetail(null)
  }

  const qrValid = detail?.qrCode && detail?.qrExpiresAt && Date.now() < new Date(detail.qrExpiresAt).getTime()

  return (
    <div>
      <PageHeader
        title="الاستئذان والانصراف المبكر"
        subtitle={trainee?.name}
        action={
          <button onClick={() => setShowForm(true)} className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-white shadow-sm">
            <Plus size={20} />
          </button>
        }
      />

      {requests.length === 0 ? (
        <EmptyState icon={History} title="لا توجد طلبات استئذان" description="اضغط على + لإنشاء طلب جديد" />
      ) : (
        <div className="flex flex-col gap-3">
          {requests.map((r) => (
            <button key={r.id} onClick={() => setDetail(r)} className="text-start">
              <Card>
                <div className="flex items-center justify-between">
                  <p className="font-extrabold text-text">{r.type}</p>
                  <StatusChip status={r.status} lang={lang} />
                </div>
                <p className="mt-1 text-sm text-text-soft">
                  {formatDate(r.fromDate, lang)} · {formatTime(r.time, lang)}
                </p>
                <p className="mt-1 truncate text-sm text-text-soft">{r.reason}</p>
              </Card>
            </button>
          ))}
        </div>
      )}

      {/* New request modal */}
      <Modal open={showForm} onClose={() => setShowForm(false)} title="طلب استئذان جديد">
        <div className="flex flex-col gap-3">
          <Field label="نوع الاستئذان">
            <select value={form.type} onChange={(e) => set('type', e.target.value)} className="input">
              {TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="من تاريخ">
              <input type="date" value={form.fromDate} onChange={(e) => set('fromDate', e.target.value)} className="input" />
            </Field>
            <Field label="إلى تاريخ">
              <input type="date" value={form.toDate} onChange={(e) => set('toDate', e.target.value)} className="input" />
            </Field>
          </div>
          <Field label="وقت الخروج المطلوب">
            <input type="time" value={form.time} onChange={(e) => set('time', e.target.value)} className="input" />
          </Field>
          <Field label="سبب الاستئذان">
            <textarea
              value={form.reason}
              onChange={(e) => set('reason', e.target.value)}
              className="input h-20 resize-none py-2"
              placeholder="الحد الأدنى 10 أحرف"
            />
          </Field>
          <Field label="اسم المستلم">
            <input value={form.receiverName} onChange={(e) => set('receiverName', e.target.value)} className="input" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="صلة القرابة">
              <input value={form.receiverRelation} onChange={(e) => set('receiverRelation', e.target.value)} className="input" />
            </Field>
            <Field label="رقم الهوية">
              <input value={form.receiverId} onChange={(e) => set('receiverId', e.target.value)} className="input" dir="ltr" />
            </Field>
          </div>
          {formError && <p className="text-sm font-bold text-danger">{formError}</p>}
          <Button onClick={submit} className="mt-1 w-full">
            إرسال الطلب
          </Button>
        </div>
      </Modal>

      {/* Detail modal */}
      <Modal open={Boolean(detail)} onClose={() => setDetail(null)} title={detail?.type}>
        {detail && (
          <div className="flex flex-col gap-4">
            <StatusChip status={detail.status} lang={lang} />
            <p className="text-sm text-text-soft">{detail.reason}</p>

            {detail.status === 'rejected' && detail.rejectReason && (
              <div className="rounded-xl bg-red-50 p-3 text-sm font-bold text-danger">سبب الرفض: {detail.rejectReason}</div>
            )}

            {detail.status === 'approved' && (
              <div className="flex flex-col items-center gap-2 rounded-xl bg-brand-tint p-4">
                {qrValid ? (
                  <>
                    <QRCodeSVG value={detail.qrCode} size={160} />
                    <p className="flex items-center gap-1.5 text-xs font-bold text-brand">
                      <QrCode size={14} /> اعرض هذا الرمز عند بوابة النادي
                    </p>
                    <p className="text-[11px] text-text-soft">صالح حتى {formatDateTime(detail.qrExpiresAt, lang)}</p>
                  </>
                ) : (
                  <p className="text-sm font-bold text-text-soft">انتهت صلاحية رمز التحقق</p>
                )}
              </div>
            )}

            {detail.status === 'executed' && (
              <div className="rounded-xl bg-green-50 p-3 text-sm font-bold text-success">تم تسليم المتدرب بنجاح ✓</div>
            )}

            {detail.status === 'pending' && (
              <Button variant="danger" onClick={() => cancelRequest(detail.id)}>
                <Ban size={16} /> إلغاء الطلب
              </Button>
            )}

            <div>
              <p className="mb-2 text-xs font-extrabold text-text-soft">سجل التدقيق</p>
              <div className="flex flex-col gap-2 border-s-2 border-border ps-3">
                {detail.auditTrail.map((a, i) => (
                  <div key={i} className="text-xs">
                    <p className="font-bold text-text">{a.action}</p>
                    <p className="text-text-soft">
                      {a.by} · {formatDateTime(a.at, lang)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-bold text-text-soft">{label}</span>
      {children}
    </label>
  )
}
