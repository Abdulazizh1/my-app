const STATUS_STYLES = {
  present: { bg: '#DCFCE7', fg: '#16A34A', label: 'حاضر', labelEn: 'Present' },
  absent: { bg: '#FEE2E2', fg: '#DC2626', label: 'غائب', labelEn: 'Absent' },
  late: { bg: '#FEF3C7', fg: '#F59E0B', label: 'متأخر', labelEn: 'Late' },
  excused: { bg: '#E8F3F1', fg: '#0B6E5F', label: 'مستأذن', labelEn: 'Excused' },
  holiday: { bg: '#F1F5F9', fg: '#5B6470', label: 'إجازة', labelEn: 'Holiday' },

  pending: { bg: '#FEF3C7', fg: '#F59E0B', label: 'قيد المراجعة', labelEn: 'Pending' },
  requested: { bg: '#FEF3C7', fg: '#F59E0B', label: 'بانتظار موافقة ولي الأمر', labelEn: 'Awaiting parent approval' },
  approved: { bg: '#DCFCE7', fg: '#16A34A', label: 'معتمد', labelEn: 'Approved' },
  rejected: { bg: '#FEE2E2', fg: '#DC2626', label: 'مرفوض', labelEn: 'Rejected' },
  executed: { bg: '#E8F3F1', fg: '#0B6E5F', label: 'منفّذ', labelEn: 'Executed' },
  cancelled: { bg: '#F1F5F9', fg: '#5B6470', label: 'ملغى', labelEn: 'Cancelled' },

  confirmed: { bg: '#DCFCE7', fg: '#16A34A', label: 'مؤكد', labelEn: 'Confirmed' },
  waitlist: { bg: '#FEF3C7', fg: '#F59E0B', label: 'قائمة انتظار', labelEn: 'Waitlist' },
  closed: { bg: '#FEE2E2', fg: '#DC2626', label: 'مغلق', labelEn: 'Closed' },
  completed: { bg: '#E8F3F1', fg: '#0B6E5F', label: 'منتهي', labelEn: 'Completed' },
  upcoming: { bg: '#DCFCE7', fg: '#16A34A', label: 'قادمة', labelEn: 'Upcoming' },
  past: { bg: '#F1F5F9', fg: '#5B6470', label: 'سابقة', labelEn: 'Past' },
}

export default function StatusChip({ status, lang = 'ar', className = '' }) {
  const s = STATUS_STYLES[status] ?? { bg: '#F1F5F9', fg: '#5B6470', label: status, labelEn: status }
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap ${className}`}
      style={{ background: s.bg, color: s.fg }}
    >
      {lang === 'ar' ? s.label : s.labelEn}
    </span>
  )
}
