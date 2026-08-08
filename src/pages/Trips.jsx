import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Calendar } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import EmptyState from '../components/ui/EmptyState'
import { useDb } from '../lib/DbContext'
import { useAuth } from '../lib/AuthContext'
import { useLang } from '../lib/i18n'
import { formatDate } from '../lib/format'

const TRIP_COLORS = { علمية: '#0B6E5F', ترفيهية: '#F1731F', رياضية: '#16A34A', ثقافية: '#8B5CF6' }

export default function Trips() {
  const { db } = useDb()
  const { session } = useAuth()
  const { lang } = useLang()
  const [tab, setTab] = useState('upcoming')
  const base = session.role === 'trainee' ? '/trainee' : '/app'

  const trips = useMemo(() => db.trips.filter((t) => t.status === tab), [db, tab])

  function seatsTaken(tripId) {
    return db.tripApprovals.filter((a) => a.tripId === tripId && a.status === 'approved').length
  }

  return (
    <div>
      <PageHeader title="الرحلات" subtitle="الزيارات والرحلات الميدانية" />

      <div className="mb-4 flex gap-2">
        {[
          { id: 'upcoming', label: 'القادمة' },
          { id: 'past', label: 'السابقة' },
        ].map((tb) => (
          <button
            key={tb.id}
            onClick={() => setTab(tb.id)}
            className={`flex-1 rounded-xl py-2 text-sm font-bold ${tab === tb.id ? 'bg-brand text-white' : 'bg-white text-text-soft'}`}
          >
            {tb.label}
          </button>
        ))}
      </div>

      {trips.length === 0 ? (
        <EmptyState icon={MapPin} title="لا توجد رحلات" />
      ) : (
        <div className="flex flex-col gap-4">
          {trips.map((t) => (
            <Link key={t.id} to={`${base}/trips/${t.id}`} className="overflow-hidden rounded-2xl bg-white shadow-sm">
              <div
                className="flex h-28 items-end p-4 text-white"
                style={{ background: `linear-gradient(155deg, ${TRIP_COLORS[t.type]}dd, ${TRIP_COLORS[t.type]})` }}
              >
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{t.type}</span>
              </div>
              <div className="p-4">
                <p className="font-extrabold text-text">{t.title}</p>
                <div className="mt-2 flex items-center gap-1.5 text-xs text-text-soft">
                  <MapPin size={13} /> {t.destination}
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-text-soft">
                  <Calendar size={13} /> {formatDate(t.date, lang)}
                </div>
                <div className="mt-2 text-xs font-bold text-brand">
                  {Math.max(0, t.capacity - seatsTaken(t.id))} مقعد متبقٍ
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
