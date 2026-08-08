import { LogOut, Languages, Phone } from 'lucide-react'
import Card from '../../components/ui/Card'
import Avatar from '../../components/ui/Avatar'
import Button from '../../components/ui/Button'
import { useDb } from '../../lib/DbContext'
import { useAuth } from '../../lib/AuthContext'
import { useActiveTrainee } from '../../lib/hooks'
import { useLang } from '../../lib/i18n'

export default function TraineeProfile() {
  const { db } = useDb()
  const { logout } = useAuth()
  const { trainee, guardian, track, group, staff } = useActiveTrainee()
  const { lang, toggleLang, t } = useLang()

  const badgeCount = db.badgeAwards.filter((a) => a.traineeId === trainee?.id).length

  return (
    <div>
      <h1 className="mb-4 text-xl font-extrabold text-text">حسابي</h1>

      <Card className="items-center gap-2 text-center">
        <Avatar name={trainee?.name} color={trainee?.color} size={72} />
        <p className="text-lg font-extrabold text-text">{trainee?.name}</p>
        <p className="text-sm text-text-soft">
          {track?.name} · {group?.name}
        </p>
        <p className="text-xs text-text-soft">🏅 {badgeCount} وسام</p>
      </Card>

      <Card className="mt-4 flex flex-col gap-2">
        <Row label="المشرف" value={staff?.name} />
        <Row label="ولي الأمر" value={guardian?.name} />
        <div className="flex items-center gap-2 border-t border-border pt-2 text-sm text-text-soft">
          <Phone size={14} /> للتواصل الطارئ يتم عبر ولي الأمر
        </div>
      </Card>

      <Card className="mt-4 flex flex-col divide-y divide-border">
        <button onClick={toggleLang} className="flex items-center justify-between py-3 text-sm font-bold text-text">
          <span className="flex items-center gap-3">
            <Languages size={18} className="text-brand" /> {t('language')}
          </span>
          <span className="text-text-soft">{lang === 'ar' ? 'العربية' : 'English'}</span>
        </button>
      </Card>

      <Button variant="danger" className="mt-5 w-full" onClick={logout}>
        <LogOut size={16} /> {t('logout')}
      </Button>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-text-soft">{label}</span>
      <span className="font-bold text-text">{value ?? '—'}</span>
    </div>
  )
}
