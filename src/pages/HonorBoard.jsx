import { useMemo, useState } from 'react'
import { ShieldCheck, Star, Users, Sparkles, BookOpen, Trophy, Award } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import Avatar from '../components/ui/Avatar'
import Modal from '../components/ui/Modal'
import Button from '../components/ui/Button'
import { useDb } from '../lib/DbContext'
import { useLang } from '../lib/i18n'
import { formatDate } from '../lib/format'

const ICONS = { ShieldCheck, Star, Users, Sparkles, BookOpen, Trophy }

export default function HonorBoard() {
  const { db } = useDb()
  const { lang } = useLang()
  const [trackFilter, setTrackFilter] = useState('all')
  const [selected, setSelected] = useState(null)

  const ranked = useMemo(() => {
    const scored = db.trainees
      .filter((t) => trackFilter === 'all' || t.trackId === trackFilter)
      .map((t) => ({
        trainee: t,
        awards: db.badgeAwards.filter((a) => a.traineeId === t.id),
      }))
      .filter((x) => x.awards.length > 0)
      .sort((a, b) => b.awards.length - a.awards.length)
    return scored
  }, [db, trackFilter])

  return (
    <div>
      <PageHeader title="لوحة التكريم" subtitle="أبطال الدورة الصيفية" />

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setTrackFilter('all')}
          className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-bold ${trackFilter === 'all' ? 'bg-brand text-white' : 'bg-white text-text-soft'}`}
        >
          كل المسارات
        </button>
        {db.tracks.map((t) => (
          <button
            key={t.id}
            onClick={() => setTrackFilter(t.id)}
            className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-bold ${trackFilter === t.id ? 'bg-brand text-white' : 'bg-white text-text-soft'}`}
          >
            {t.name}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        {ranked.map(({ trainee, awards }, i) => {
          const hidden = !trainee.publicConsent
          const track = db.tracks.find((t) => t.id === trainee.trackId)
          return (
            <button
              key={trainee.id}
              onClick={() => setSelected({ trainee, awards })}
              className="flex items-center gap-3 rounded-2xl bg-white p-3 text-start shadow-sm"
            >
              <span className="w-5 text-center text-sm font-extrabold text-text-soft">{i + 1}</span>
              <Avatar name={hidden ? 'م ع' : trainee.name} color={trainee.color} size={48} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-extrabold text-text">{hidden ? 'متدرب (خصوصية مفعّلة)' : trainee.name}</p>
                <p className="truncate text-xs text-text-soft">{track?.name}</p>
              </div>
              <div className="flex items-center gap-1 rounded-full bg-accent-light px-2.5 py-1 text-xs font-extrabold text-accent">
                <Award size={13} /> {awards.length}
              </div>
            </button>
          )
        })}
      </div>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="">
        {selected && (
          <div className="flex flex-col items-center gap-4 text-center">
            <Avatar name={selected.trainee.publicConsent ? selected.trainee.name : 'م ع'} color={selected.trainee.color} size={72} />
            <div>
              <p className="text-lg font-extrabold text-text">
                {selected.trainee.publicConsent ? selected.trainee.name : 'متدرب (خصوصية مفعّلة)'}
              </p>
              <p className="text-sm text-text-soft">{db.tracks.find((t) => t.id === selected.trainee.trackId)?.name}</p>
            </div>
            <div className="grid w-full grid-cols-2 gap-3">
              {selected.awards.map((a) => {
                const badge = db.badges.find((b) => b.id === a.badgeId)
                const Icon = ICONS[badge.icon] ?? Award
                return (
                  <div key={a.id} className="flex flex-col items-center gap-2 rounded-2xl bg-app-bg p-4">
                    <div
                      className="flex h-14 w-14 items-center justify-center rounded-full shadow-[0_8px_18px_-6px_rgba(0,0,0,0.35)]"
                      style={{ background: `linear-gradient(155deg, ${badge.color}f2, ${badge.color})` }}
                    >
                      <Icon size={26} color="white" />
                    </div>
                    <p className="text-xs font-extrabold text-text">{badge.name}</p>
                    <p className="text-[11px] text-text-soft">{formatDate(a.awardedAt, lang)}</p>
                  </div>
                )
              })}
            </div>
            <Button variant="outline" className="w-full" onClick={() => window.print()}>
              تنزيل الشهادة الرقمية
            </Button>
          </div>
        )}
      </Modal>
    </div>
  )
}
