import { Link } from 'react-router-dom'
import { Users, FileCheck2, Bus, TrendingUp, Clock } from 'lucide-react'
import Card from '../../components/ui/Card'
import StatusChip from '../../components/ui/StatusChip'
import { useDb } from '../../lib/DbContext'
import { todayISO } from '../../lib/format'

export default function AdminDashboard() {
  const { db } = useDb()
  const today = todayISO()

  const todayRecords = db.attendanceRecords.filter((r) => r.date === today)
  const presentToday = todayRecords.filter((r) => r.status === 'present' || r.status === 'late').length
  const attendancePct = todayRecords.length ? Math.round((presentToday / todayRecords.length) * 100) : 0
  const pendingPermissions = db.permissionRequests.filter((r) => r.status === 'pending')
  const upcomingTrips = db.trips.filter((t) => t.status === 'upcoming')

  const stats = [
    { label: 'إجمالي المتدربين', value: db.trainees.length, icon: Users, color: '#0B6E5F' },
    { label: 'نسبة حضور اليوم', value: `${attendancePct}%`, icon: TrendingUp, color: '#16A34A' },
    { label: 'استئذانات قيد المراجعة', value: pendingPermissions.length, icon: FileCheck2, color: '#F59E0B' },
    { label: 'رحلات قادمة', value: upcomingTrips.length, icon: Bus, color: '#F1731F' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-text">نظرة عامة</h1>
      <p className="mt-1 text-sm text-text-soft">{db.program.name}</p>

      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="gap-2">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{ background: `${s.color}1a`, color: s.color }}
            >
              <s.icon size={18} />
            </div>
            <p className="text-2xl font-extrabold text-text">{s.value}</p>
            <p className="text-xs font-bold text-text-soft">{s.label}</p>
          </Card>
        ))}
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-extrabold text-text">طلبات استئذان قيد المراجعة</h2>
            <Link to="/admin/permissions" className="text-xs font-bold text-brand">
              عرض الكل
            </Link>
          </div>
          {pendingPermissions.length === 0 ? (
            <p className="py-6 text-center text-sm text-text-soft">لا توجد طلبات قيد المراجعة</p>
          ) : (
            <div className="flex flex-col gap-2">
              {pendingPermissions.slice(0, 5).map((r) => {
                const trainee = db.trainees.find((t) => t.id === r.traineeId)
                return (
                  <div key={r.id} className="flex items-center justify-between rounded-xl bg-app-bg px-3 py-2 text-sm">
                    <span className="font-bold text-text">{trainee?.name}</span>
                    <span className="text-text-soft">{r.type}</span>
                  </div>
                )
              })}
            </div>
          )}
        </Card>

        <Card>
          <div className="mb-3 flex items-center gap-2">
            <Clock size={16} className="text-brand" />
            <h2 className="font-extrabold text-text">الرحلات القادمة</h2>
          </div>
          <div className="flex flex-col gap-2">
            {upcomingTrips.map((t) => {
              const seats = db.tripApprovals.filter((a) => a.tripId === t.id && a.status === 'approved').length
              return (
                <div key={t.id} className="flex items-center justify-between rounded-xl bg-app-bg px-3 py-2 text-sm">
                  <span className="font-bold text-text">{t.title}</span>
                  <StatusChip status="upcoming" />
                  <span className="text-xs text-text-soft">
                    {seats}/{t.capacity}
                  </span>
                </div>
              )
            })}
          </div>
        </Card>
      </div>
    </div>
  )
}
