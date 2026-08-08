import { ChevronRight, ChevronLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useLang } from '../../lib/i18n'

export default function PageHeader({ title, subtitle, action, back = true }) {
  const navigate = useNavigate()
  const { dir } = useLang()
  const Back = dir === 'rtl' ? ChevronRight : ChevronLeft
  return (
    <div className="mb-4 flex items-center gap-3">
      {back && (
        <button
          onClick={() => navigate(-1)}
          aria-label="رجوع"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white shadow-sm"
        >
          <Back size={20} />
        </button>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-xl font-extrabold text-text">{title}</h1>
        {subtitle && <p className="truncate text-sm text-text-soft">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
