import { NavLink, Outlet, Navigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  FileCheck2,
  Newspaper,
  Bus,
  Award,
  BarChart3,
  LogOut,
  Languages,
} from 'lucide-react'
import { useAuth } from '../../lib/AuthContext'
import { useLang } from '../../lib/i18n'

const NAV = [
  { to: '/admin', end: true, icon: LayoutDashboard, label: 'نظرة عامة', labelEn: 'Overview' },
  { to: '/admin/users', icon: Users, label: 'المستخدمون', labelEn: 'Users' },
  { to: '/admin/permissions', icon: FileCheck2, label: 'طلبات الاستئذان', labelEn: 'Permissions' },
  { to: '/admin/news', icon: Newspaper, label: 'الأخبار والتعاميم', labelEn: 'News' },
  { to: '/admin/trips', icon: Bus, label: 'الرحلات', labelEn: 'Trips' },
  { to: '/admin/badges', icon: Award, label: 'الأوسمة', labelEn: 'Badges' },
  { to: '/admin/reports', icon: BarChart3, label: 'التقارير', labelEn: 'Reports' },
]

export default function AdminShell() {
  const { session, logout } = useAuth()
  const { lang, toggleLang } = useLang()
  if (!session || session.role !== 'admin') return <Navigate to="/login" replace />

  return (
    <div className="flex min-h-screen bg-app-bg">
      <aside className="flex w-64 shrink-0 flex-col border-e border-border bg-white p-4 max-md:hidden">
        <div className="mb-6 flex items-center gap-2 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-tint p-1">
            <img src={`${import.meta.env.BASE_URL}logo.png`} alt="نادي جياد" className="h-full w-full object-contain" />
          </div>
          <div>
            <p className="font-extrabold text-text">نادي جياد</p>
            <p className="text-xs text-text-soft">لوحة التحكم الإدارية</p>
          </div>
        </div>
        <nav className="flex flex-1 flex-col gap-1">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition-colors ${
                  isActive ? 'bg-brand-tint text-brand' : 'text-text-soft hover:bg-black/5'
                }`
              }
            >
              <item.icon size={18} />
              {lang === 'ar' ? item.label : item.labelEn}
            </NavLink>
          ))}
        </nav>
        <button onClick={toggleLang} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-text-soft hover:bg-black/5">
          <Languages size={18} />
          {lang === 'ar' ? 'English' : 'العربية'}
        </button>
        <button onClick={logout} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-danger hover:bg-red-50">
          <LogOut size={18} />
          {lang === 'ar' ? 'تسجيل الخروج' : 'Log out'}
        </button>
      </aside>

      <div className="flex-1 overflow-x-hidden p-4 md:p-8">
        <Outlet />
      </div>
    </div>
  )
}
