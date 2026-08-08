import { Link } from 'react-router-dom'
import { Users, ClipboardCheck, Clock3, CheckCircle2 } from 'lucide-react'
import Card from '../../components/ui/Card'
import Avatar from '../../components/ui/Avatar'
import IconTile from '../../components/ui/IconTile'
import { useDb } from '../../lib/DbContext'
import { useAuth } from '../../lib/AuthContext'
import { useLang } from '../../lib/i18n'
import { formatTime, todayISO } from '../../lib/format'

export default function StaffHome() {
  const { db } = useDb()
  const { session } = useAuth()
  const { lang } = useLang()
  const today = todayISO()

  const me = db.staff.find((s) => s.id === session.userId)
  const myGroup = db.groups.find((g) => g.staffId === me.id)
  const roster = myGroup ? db.trainees.filter((t) => myGroup.traineeIds.includes(t.id)) : []
  const todaySessions = db.sessions
    .filter((s) => s.date === today && (s.staffId === me.id || s.groupId === myGroup?.id))
    .sort((a, b) => a.startTime.localeCompare(b.startTime))

  const todayRecords = db.attendanceRecords.filter((r) => r.date === today && roster.some((t) => t.id === r.traineeId))
  const attendanceTaken = roster.length > 0 && todayRecords.length >= roster.length

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <Avatar name={me.name} color={me.avatarColor} size={52} />
        <div>
          <p className="text-sm text-text-soft">مرحباً 👋</p>
          <h1 className="text-lg font-extrabold text-text">{me.name}</h1>
          <p className="text-xs text-text-soft">
            {me.roleLabel} — {me.specialty}
          </p>
        </div>
      </div>

      <Card
        className={`flex-row items-center gap-3 ${attendanceTaken ? 'border border-success/30 bg-green-50' : 'border-2 border-accent/30 bg-accent-light'}`}
      >
        <IconTile icon={attendanceTaken ? CheckCircle2 : ClipboardCheck} color={attendanceTaken ? '#16A34A' : '#F1731F'} />
        <div className="min-w-0 flex-1">
          <p className="font-extrabold text-text">{attendanceTaken ? 'تم رصد حضور اليوم' : 'لم يُرصد حضور اليوم بعد'}</p>
          <p className="text-xs text-text-soft">
            {myGroup?.name} · {roster.length} متدرب
          </p>
        </div>
        <Link to="/staff/attendance" className="rounded-xl bg-brand px-3 py-2 text-xs font-bold text-white">
          {attendanceTaken ? 'مراجعة' : 'رصد الآن'}
        </Link>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Card className="items-center text-center">
          <Users size={20} className="text-brand" />
          <p className="mt-1 text-2xl font-extrabold text-text">{roster.length}</p>
          <p className="text-xs font-bold text-text-soft">متدربو مجموعتي</p>
        </Card>
        <Card className="items-center text-center">
          <Clock3 size={20} className="text-accent" />
          <p className="mt-1 text-2xl font-extrabold text-text">{todaySessions.length}</p>
          <p className="text-xs font-bold text-text-soft">أنشطة اليوم</p>
        </Card>
      </div>

      <div>
        <h2 className="mb-2 text-sm font-extrabold text-text-soft">جدول اليوم</h2>
        <div className="flex flex-col gap-2">
          {todaySessions.map((s) => (
            <Card key={s.id} className="flex-row items-center gap-3">
              <div className="w-16 shrink-0 text-center">
                <p className="text-xs font-extrabold text-brand">{formatTime(s.startTime, lang)}</p>
              </div>
              <div className="h-8 w-px bg-border" />
              <p className="font-bold text-text">{s.title}</p>
            </Card>
          ))}
          {todaySessions.length === 0 && <p className="py-4 text-center text-sm text-text-soft">لا توجد أنشطة اليوم</p>}
        </div>
      </div>

      <div>
        <h2 className="mb-2 text-sm font-extrabold text-text-soft">قائمة مجموعتي</h2>
        <div className="flex flex-col gap-2">
          {roster.map((t) => (
            <Card key={t.id} className="flex-row items-center gap-3">
              <Avatar name={t.name} color={t.color} size={36} />
              <p className="font-bold text-text">{t.name}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
