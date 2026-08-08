import { LogOut, Languages, Clock3 } from 'lucide-react'
import Card from '../../components/ui/Card'
import Avatar from '../../components/ui/Avatar'
import Button from '../../components/ui/Button'
import { useDb } from '../../lib/DbContext'
import { useAuth } from '../../lib/AuthContext'
import { useLang } from '../../lib/i18n'

export default function StaffProfile() {
  const { db } = useDb()
  const { session, logout } = useAuth()
  const { lang, toggleLang, t } = useLang()

  const me = db.staff.find((s) => s.id === session.userId)
  const myGroup = db.groups.find((g) => g.staffId === me.id)
  const track = db.tracks.find((tr) => tr.id === me.trackId)

  return (
    <div>
      <h1 className="mb-4 text-xl font-extrabold text-text">حسابي</h1>

      <Card className="items-center gap-2 text-center">
        <Avatar name={me.name} color={me.avatarColor} size={72} />
        <p className="text-lg font-extrabold text-text">{me.name}</p>
        <p className="text-sm text-text-soft">
          {me.roleLabel} — {me.specialty}
        </p>
        <p dir="ltr" className="text-xs text-text-soft">
          {me.phone}
        </p>
      </Card>

      <Card className="mt-4 flex flex-col gap-2">
        <Row label="المسار" value={track?.name} />
        <Row label="المجموعة" value={myGroup?.name} />
        <Row label="عدد المتدربين" value={myGroup?.traineeIds.length} />
        <div className="flex items-center gap-2 border-t border-border pt-2 text-sm text-text-soft">
          <Clock3 size={14} /> {me.officeHours}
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
