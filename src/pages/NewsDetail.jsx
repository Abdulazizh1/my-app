import { useParams } from 'react-router-dom'
import { Share2 } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import { useDb } from '../lib/DbContext'
import { useLang } from '../lib/i18n'
import { formatDateTime } from '../lib/format'

export default function NewsDetail() {
  const { newsId } = useParams()
  const { db } = useDb()
  const { lang } = useLang()
  const post = db.newsPosts.find((p) => p.id === newsId)

  if (!post) return null

  async function share() {
    const text = `${post.title}\n\n${post.content}`
    if (navigator.share) {
      try {
        await navigator.share({ title: post.title, text })
      } catch {
        // user cancelled share sheet
      }
    } else {
      await navigator.clipboard.writeText(text)
      alert('تم نسخ الخبر للمشاركة')
    }
  }

  return (
    <div>
      <PageHeader title="تفاصيل الخبر" />
      <Card>
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-brand-tint px-3 py-1 text-xs font-bold text-brand">{post.category}</span>
          {post.urgent && <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-danger">عاجل</span>}
        </div>
        <h1 className="mt-3 text-lg font-extrabold text-text">{post.title}</h1>
        <p className="mt-1 text-xs text-text-soft">{formatDateTime(post.publishedAt, lang)}</p>
        <p className="mt-4 whitespace-pre-line leading-8 text-text">{post.content}</p>
        <button onClick={share} className="mt-5 flex items-center gap-2 text-sm font-bold text-brand">
          <Share2 size={16} /> مشاركة الخبر
        </button>
      </Card>
    </div>
  )
}
