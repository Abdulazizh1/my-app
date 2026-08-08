import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Newspaper } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import EmptyState from '../components/ui/EmptyState'
import { useDb } from '../lib/DbContext'
import { useAuth } from '../lib/AuthContext'
import { useLang } from '../lib/i18n'
import { formatDateTime } from '../lib/format'

const CATEGORIES = ['الكل', 'إعلانات', 'فعاليات', 'أخبار النادي', 'تعاميم عاجلة']

export default function News() {
  const { db } = useDb()
  const { session } = useAuth()
  const { lang } = useLang()
  const [category, setCategory] = useState('الكل')
  const base = session.role === 'trainee' ? '/trainee' : '/app'

  const posts = useMemo(() => {
    const list = [...db.newsPosts].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
    return category === 'الكل' ? list : list.filter((p) => p.category === category)
  }, [db, category])

  return (
    <div>
      <PageHeader title="الأخبار والإعلانات" />

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-bold ${category === c ? 'bg-brand text-white' : 'bg-white text-text-soft'}`}
          >
            {c}
          </button>
        ))}
      </div>

      {posts.length === 0 ? (
        <EmptyState icon={Newspaper} title="لا توجد أخبار في هذا التصنيف" />
      ) : (
        <div className="flex flex-col gap-3">
          {posts.map((p) => (
            <Link key={p.id} to={`${base}/news/${p.id}`} className="flex gap-3 rounded-2xl bg-white p-3 shadow-sm">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-brand">
                <Newspaper size={22} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  {p.urgent && <span className="h-1.5 w-1.5 rounded-full bg-danger" />}
                  <span className="truncate text-xs font-bold text-brand">{p.category}</span>
                </div>
                <p className="mt-0.5 line-clamp-1 font-extrabold text-text">{p.title}</p>
                <p className="line-clamp-2 text-xs text-text-soft">{p.content}</p>
                <p className="mt-1 text-[11px] text-text-soft">{formatDateTime(p.publishedAt, lang)}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
