import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { MapPin, Calendar, Clock3, Wallet, Wrench, ShieldCheck, CheckCircle2, HandHeart, XCircle } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import StatusChip from '../components/ui/StatusChip'
import { useDb } from '../lib/DbContext'
import { useAuth } from '../lib/AuthContext'
import { useActiveTrainee } from '../lib/hooks'
import { useLang } from '../lib/i18n'
import { formatDate, formatDateTime, formatTime } from '../lib/format'

const TRIP_COLORS = { علمية: '#0B6E5F', ترفيهية: '#F1731F', رياضية: '#16A34A', ثقافية: '#8B5CF6' }

export default function TripDetail() {
  const { tripId } = useParams()
  const { db, mutate } = useDb()
  const { session } = useAuth()
  const { trainee, guardian } = useActiveTrainee()
  const { lang } = useLang()
  const isTrainee = session.role === 'trainee'
  const [healthNotes, setHealthNotes] = useState(trainee?.healthNotes ?? '')
  const [agree, setAgree] = useState(false)

  const trip = db.trips.find((t) => t.id === tripId)
  const staff = db.staff.find((s) => s.id === trip?.staffId)
  const approval = useMemo(
    () => db.tripApprovals.find((a) => a.tripId === tripId && a.traineeId === trainee?.id),
    [db, tripId, trainee],
  )
  const seatsTaken = db.tripApprovals.filter((a) => a.tripId === tripId && a.status === 'approved').length
  const seatsLeft = Math.max(0, (trip?.capacity ?? 0) - seatsTaken)

  if (!trip) return null

  function requestFromTrainee() {
    mutate((d) => {
      d.tripApprovals.push({
        id: `ta-${Date.now()}`,
        tripId,
        traineeId: trainee.id,
        status: 'requested',
        requestedBy: 'trainee',
        healthNotes: '',
        signedAt: null,
      })
      trainee.guardianIds.forEach((guardianId) => {
        d.notifications.unshift({
          id: `ntf-${Date.now()}-${guardianId}`,
          userId: guardianId,
          type: 'trip',
          title: `${trainee.name} يطلب المشاركة في رحلة`,
          body: trip.title,
          deepLink: `/app/trips/${tripId}`,
          read: false,
          createdAt: new Date().toISOString(),
        })
      })
    })
  }

  function guardianConfirm() {
    mutate((d) => {
      const trip2 = d.trips.find((t) => t.id === tripId)
      const currentTaken = d.tripApprovals.filter((a) => a.tripId === tripId && a.status === 'approved').length
      const status = currentTaken < trip2.capacity ? 'approved' : 'waitlist'
      const existing = d.tripApprovals.find((a) => a.tripId === tripId && a.traineeId === trainee.id)
      if (existing) {
        existing.status = status
        existing.healthNotes = healthNotes
        existing.signedAt = new Date().toISOString()
        existing.approvedBy = guardian.id
      } else {
        d.tripApprovals.push({
          id: `ta-${Date.now()}`,
          tripId,
          traineeId: trainee.id,
          status,
          requestedBy: 'guardian',
          healthNotes,
          signedAt: new Date().toISOString(),
        })
      }
      if (existing?.requestedBy === 'trainee') {
        d.notifications.unshift({
          id: `ntf-${Date.now()}-${trainee.id}`,
          userId: trainee.id,
          type: 'trip',
          title: 'وافق ولي أمرك على مشاركتك',
          body: trip.title,
          deepLink: `/trainee/trips/${tripId}`,
          read: false,
          createdAt: new Date().toISOString(),
        })
      }
    })
  }

  function guardianReject() {
    mutate((d) => {
      const existing = d.tripApprovals.find((a) => a.tripId === tripId && a.traineeId === trainee.id)
      if (existing) {
        existing.status = 'rejected'
        existing.approvedBy = guardian.id
      }
      d.notifications.unshift({
        id: `ntf-${Date.now()}-${trainee.id}`,
        userId: trainee.id,
        type: 'trip',
        title: 'رفض ولي أمرك طلب المشاركة',
        body: trip.title,
        deepLink: `/trainee/trips/${tripId}`,
        read: false,
        createdAt: new Date().toISOString(),
      })
    })
  }

  return (
    <div>
      <PageHeader title={trip.title} />

      <div
        className="mb-4 flex h-32 items-end rounded-2xl p-4 text-white"
        style={{ background: `linear-gradient(155deg, ${TRIP_COLORS[trip.type]}dd, ${TRIP_COLORS[trip.type]})` }}
      >
        <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{trip.type}</span>
      </div>

      <Card className="flex flex-col gap-3">
        <InfoRow icon={MapPin} label="الوجهة" value={trip.destination} />
        <InfoRow icon={Calendar} label="التاريخ" value={formatDate(trip.date, lang)} />
        <InfoRow icon={Clock3} label="المغادرة / العودة" value={`${formatTime(trip.departTime, lang)} - ${formatTime(trip.returnTime, lang)}`} />
        <InfoRow icon={Wallet} label="التكلفة" value={trip.cost > 0 ? `${trip.cost} ريال` : 'مجانية'} />
        <InfoRow icon={ShieldCheck} label="المشرف المسؤول" value={staff?.name} />
        <InfoRow icon={Wrench} label="الأدوات المطلوبة" value={trip.tools.join('، ')} />
      </Card>

      <Card className="mt-4">
        <p className="font-extrabold text-text">حالة المقاعد</p>
        <p className="mt-1 text-sm text-text-soft">{seatsLeft} من {trip.capacity} مقعد متبقٍ</p>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-black/5">
          <div className="h-full bg-brand" style={{ width: `${(seatsTaken / trip.capacity) * 100}%` }} />
        </div>
      </Card>

      {/* No approval record yet */}
      {!approval && trip.status !== 'past' && isTrainee && (
        <Card className="mt-4 flex flex-col items-center gap-3 text-center">
          <HandHeart className="text-brand" size={28} />
          <p className="font-extrabold text-text">تريد المشاركة في هذه الرحلة؟</p>
          <p className="text-xs text-text-soft">سيُرسل طلبك لولي أمرك للموافقة النهائية وحجز المقعد.</p>
          <Button onClick={requestFromTrainee}>طلب المشاركة</Button>
        </Card>
      )}

      {!approval && trip.status !== 'past' && !isTrainee && (
        <Card className="mt-4 flex flex-col gap-3">
          <p className="font-extrabold text-text">الموافقة الرقمية وحجز مقعد</p>
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-text-soft">ملاحظات صحية أو غذائية (اختياري)</span>
            <textarea value={healthNotes} onChange={(e) => setHealthNotes(e.target.value)} className="input h-16 resize-none py-2" />
          </label>
          <label className="flex items-start gap-2 text-xs text-text-soft">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5" />
            أقرّ بموافقتي على مشاركة ابني/ابنتي في هذه الرحلة وأتحمّل المسؤولية الكاملة وفق سياسة النادي.
          </label>
          <Button disabled={!agree} onClick={guardianConfirm}>
            موافقة وحجز مقعد
          </Button>
        </Card>
      )}

      {/* Trainee requested, awaiting parent */}
      {approval?.status === 'requested' && isTrainee && (
        <Card className="mt-4 items-center gap-2 text-center">
          <Clock3 className="text-warning" size={28} />
          <p className="font-extrabold text-text">طلبك قيد المراجعة</p>
          <StatusChip status="requested" lang={lang} />
        </Card>
      )}

      {approval?.status === 'requested' && !isTrainee && (
        <Card className="mt-4 flex flex-col gap-3 border-2 border-accent/30 bg-accent-light">
          <p className="font-extrabold text-text">{trainee?.name} يطلب المشاركة في هذه الرحلة</p>
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-text-soft">ملاحظات صحية أو غذائية (اختياري)</span>
            <textarea value={healthNotes} onChange={(e) => setHealthNotes(e.target.value)} className="input h-16 resize-none py-2" />
          </label>
          <label className="flex items-start gap-2 text-xs text-text-soft">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5" />
            أقرّ بموافقتي على مشاركة ابني/ابنتي في هذه الرحلة وأتحمّل المسؤولية الكاملة وفق سياسة النادي.
          </label>
          <div className="flex gap-2">
            <Button disabled={!agree} onClick={guardianConfirm} className="flex-1">
              موافقة وحجز مقعد
            </Button>
            <Button variant="danger" onClick={guardianReject} className="flex-1">
              <XCircle size={16} /> رفض
            </Button>
          </div>
        </Card>
      )}

      {/* Approved / waitlisted */}
      {(approval?.status === 'approved' || approval?.status === 'waitlist') && (
        <Card className="mt-4 items-center gap-2 text-center">
          <CheckCircle2 className="text-success" size={28} />
          <p className="font-extrabold text-text">{isTrainee ? 'وافق ولي أمرك على مشاركتك' : 'تم تسجيل موافقتك'}</p>
          <StatusChip status={approval.status} lang={lang} />
          <p className="text-xs text-text-soft">تاريخ التوقيع: {formatDateTime(approval.signedAt, lang)}</p>
        </Card>
      )}

      {/* Rejected */}
      {approval?.status === 'rejected' && (
        <Card className="mt-4 items-center gap-2 text-center">
          <XCircle className="text-danger" size={28} />
          <p className="font-extrabold text-text">{isTrainee ? 'رفض ولي أمرك طلب المشاركة' : 'تم رفض المشاركة'}</p>
          <StatusChip status="rejected" lang={lang} />
        </Card>
      )}
    </div>
  )
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand">
        <Icon size={15} />
      </div>
      <div>
        <p className="text-xs font-bold text-text-soft">{label}</p>
        <p className="font-bold text-text">{value}</p>
      </div>
    </div>
  )
}
