import { Download } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import { useDb } from '../../lib/DbContext'

function downloadCsv(filename, rows) {
  const csv = rows.map((r) => r.map((c) => `"${String(c ?? '').replaceAll('"', '""')}"`).join(',')).join('\n')
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function AdminReports() {
  const { db } = useDb()

  const totalRecords = db.attendanceRecords.length
  const present = db.attendanceRecords.filter((r) => r.status === 'present' || r.status === 'late').length
  const attendancePct = totalRecords ? Math.round((present / totalRecords) * 100) : 0

  const byStatus = ['pending', 'approved', 'rejected', 'executed', 'cancelled'].map((s) => ({
    status: s,
    count: db.permissionRequests.filter((r) => r.status === s).length,
  }))
  const maxCount = Math.max(1, ...byStatus.map((s) => s.count))

  const tripOccupancy = db.trips.map((t) => ({
    title: t.title,
    approved: db.tripApprovals.filter((a) => a.tripId === t.id && a.status === 'approved').length,
    capacity: t.capacity,
  }))

  function exportAttendance() {
    const rows = [
      ['المتدرب', 'التاريخ', 'الحالة', 'وقت الدخول', 'وقت الخروج'],
      ...db.attendanceRecords.map((r) => [db.trainees.find((t) => t.id === r.traineeId)?.name, r.date, r.status, r.checkIn, r.checkOut]),
    ]
    downloadCsv('attendance_report.csv', rows)
  }

  function exportPermissions() {
    const rows = [
      ['المتدرب', 'النوع', 'التاريخ', 'الحالة', 'ولي الأمر'],
      ...db.permissionRequests.map((r) => [
        db.trainees.find((t) => t.id === r.traineeId)?.name,
        r.type,
        r.fromDate,
        r.status,
        db.guardians.find((g) => g.id === r.guardianId)?.name,
      ]),
    ]
    downloadCsv('permission_requests.csv', rows)
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-text">التقارير</h1>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-text">نسبة الحضور العامة</h2>
            <Button variant="outline" className="!h-9 !px-3 text-xs" onClick={exportAttendance}>
              <Download size={13} /> تصدير CSV
            </Button>
          </div>
          <p className="mt-4 text-4xl font-extrabold text-success">{attendancePct}%</p>
          <p className="text-xs text-text-soft">من إجمالي {totalRecords} سجل حضور خلال الدورة</p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-text">طلبات الاستئذان حسب الحالة</h2>
            <Button variant="outline" className="!h-9 !px-3 text-xs" onClick={exportPermissions}>
              <Download size={13} /> تصدير CSV
            </Button>
          </div>
          <div className="mt-4 flex flex-col gap-2">
            {byStatus.map((s) => (
              <div key={s.status} className="flex items-center gap-2 text-xs">
                <span className="w-16 shrink-0 text-text-soft">{s.status}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/5">
                  <div className="h-full bg-brand" style={{ width: `${(s.count / maxCount) * 100}%` }} />
                </div>
                <span className="w-4 shrink-0 font-bold text-text">{s.count}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="md:col-span-2">
          <h2 className="font-extrabold text-text">إشغال الرحلات</h2>
          <div className="mt-4 flex flex-col gap-3">
            {tripOccupancy.map((t) => (
              <div key={t.title}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-bold text-text">{t.title}</span>
                  <span className="text-text-soft">
                    {t.approved}/{t.capacity}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-black/5">
                  <div className="h-full bg-accent" style={{ width: `${Math.min(100, (t.approved / t.capacity) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
