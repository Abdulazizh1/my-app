import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { MapPin, Calendar, Clock3, Wallet, Wrench, ShieldCheck, CheckCircle2 } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import StatusChip from '../components/ui/StatusChip'
import { useDb } from '../lib/DbContext'
import { useActiveTrainee } from '../lib/hooks'
import { useLang } from '../lib/i18n'
import { formatDate, formatDateTime, formatTime } from '../lib/format'

const TRIP_COLORS = { علمية: '#0B6E5F', ترفيهية: '#F1731F', رياضية: '#16A34A', ثقافية: '#8B5CF6' }

export default function TripDetail() {
  const { tripId } = useParams()
  const { db, mutate } = useDb()
  const { trainee } = useActiveTrainee()
  const { lang } = useLang()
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

  function confirm() {
    mutate((d) => {
      const trip2 = d.trips.find((t) => t.id === tripId)
      const currentTaken = d.tripApprovals.filter((a) => a.tripId === tripId && a.status === 'approved').length
      const status = currentTaken < trip2.capacity ? 'approved' : 'waitlist'
      d.tripApprovals.push({
        id: `ta-${Date.now()}`,
        tripId,
        traineeId: trainee.id,
        status,
        healthNotes,
        signedAt: new Date().toISOString(),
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

      {approval ? (
        <Card className="mt-4 items-center gap-2 text-center">
          <CheckCircle2 className="text-success" size={28} />
          <p className="font-extrabold text-text">تم تسجيل موافقتك</p>
          <StatusChip status={approval.status} lang={lang} />
          <p className="text-xs text-text-soft">تاريخ التوقيع: {formatDateTime(approval.signedAt, lang)}</p>
        </Card>
      ) : trip.status === 'past' ? null : (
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
          <Button disabled={!agree} onClick={confirm}>
            موافقة وحجز مقعد
          </Button>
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
