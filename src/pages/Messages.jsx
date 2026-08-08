import { useMemo, useRef, useState } from 'react'
import { Send, Paperclip, ChevronRight, Flag, Clock3, MessageCircle } from 'lucide-react'
import Avatar from '../components/ui/Avatar'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import { useDb } from '../lib/DbContext'
import { useAuth } from '../lib/AuthContext'
import { useLang } from '../lib/i18n'
import { formatDateTime } from '../lib/format'

export default function Messages() {
  const { db, mutate } = useDb()
  const { session } = useAuth()
  const { lang } = useLang()
  const [activeId, setActiveId] = useState(null)
  const [text, setText] = useState('')
  const [attachment, setAttachment] = useState(null)
  const fileRef = useRef(null)

  const conversations = useMemo(
    () => db.conversations.filter((c) => c.guardianId === session.userId),
    [db, session],
  )

  const active = conversations.find((c) => c.id === activeId)
  const activeStaff = active ? db.staff.find((s) => s.id === active.staffId) : null
  const activeMessages = useMemo(
    () => (active ? db.messages.filter((m) => m.conversationId === active.id).sort((a, b) => new Date(a.sentAt) - new Date(b.sentAt)) : []),
    [db, active],
  )

  const hour = new Date().getHours()
  const inOfficeHours = hour >= 8 && hour < 15

  function lastMessage(conv) {
    const msgs = db.messages.filter((m) => m.conversationId === conv.id)
    return msgs[msgs.length - 1]
  }

  function send() {
    if (!text.trim() && !attachment) return
    mutate((d) => {
      d.messages.push({
        id: `msg-${Date.now()}`,
        conversationId: active.id,
        senderRole: 'guardian',
        text: text.trim(),
        attachments: attachment ? [attachment] : [],
        sentAt: new Date().toISOString(),
        readAt: null,
      })
    })
    setText('')
    setAttachment(null)
  }

  function handleFile(e) {
    const f = e.target.files?.[0]
    if (!f) return
    if (f.size > 10 * 1024 * 1024) {
      alert('الحد الأقصى لحجم المرفق 10 ميجابايت')
      return
    }
    setAttachment({ name: f.name, size: f.size })
  }

  if (active) {
    return (
      <div className="flex h-[calc(100vh-7rem)] flex-col">
        <div className="mb-3 flex items-center gap-3">
          <button onClick={() => setActiveId(null)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm">
            <ChevronRight size={20} />
          </button>
          <Avatar name={activeStaff?.name} color={activeStaff?.avatarColor} size={40} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-extrabold text-text">{activeStaff?.name}</p>
            <p className="truncate text-xs text-text-soft">{activeStaff?.specialty}</p>
          </div>
          <button onClick={() => alert('تم إرسال بلاغك إلى إدارة النادي.')} className="text-text-soft">
            <Flag size={16} />
          </button>
        </div>

        {!inOfficeHours && (
          <div className="mb-2 flex items-center gap-2 rounded-xl bg-brand-tint px-3 py-2 text-xs font-bold text-brand">
            <Clock3 size={14} /> خارج أوقات الدوام — الرد المتوقع خلال ساعات العمل (8ص - 3ظ)
          </div>
        )}

        <div className="flex-1 overflow-y-auto rounded-2xl bg-white p-4">
          <div className="flex flex-col gap-3">
            {activeMessages.map((m) => (
              <div key={m.id} className={`flex ${m.senderRole === 'guardian' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${
                    m.senderRole === 'guardian' ? 'bg-brand text-white' : 'bg-app-bg text-text'
                  }`}
                >
                  {m.text}
                  {m.attachments?.map((a) => (
                    <div key={a.name} className="mt-1 flex items-center gap-1 text-xs opacity-80">
                      <Paperclip size={12} /> {a.name}
                    </div>
                  ))}
                  <p className={`mt-1 text-[10px] ${m.senderRole === 'guardian' ? 'text-white/70' : 'text-text-soft'}`}>
                    {formatDateTime(m.sentAt, lang)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <button onClick={() => fileRef.current?.click()} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
            <Paperclip size={18} />
          </button>
          <input ref={fileRef} type="file" className="hidden" onChange={handleFile} />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder={attachment ? attachment.name : 'اكتب رسالتك...'}
            className="input flex-1"
          />
          <Button onClick={send} className="!h-11 !w-11 !px-0">
            <Send size={18} />
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <h1 className="mb-4 text-xl font-extrabold text-text">الرسائل</h1>
      {conversations.length === 0 ? (
        <EmptyState icon={MessageCircle} title="لا توجد محادثات" />
      ) : (
        <div className="flex flex-col gap-2">
          {conversations.map((c) => {
            const staff = db.staff.find((s) => s.id === c.staffId)
            const last = lastMessage(c)
            return (
              <button key={c.id} onClick={() => setActiveId(c.id)} className="flex items-center gap-3 rounded-2xl bg-white p-3 text-start shadow-sm">
                <Avatar name={staff?.name} color={staff?.avatarColor} size={48} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-extrabold text-text">{staff?.name}</p>
                  <p className="truncate text-xs text-text-soft">{last?.text || 'ابدأ المحادثة'}</p>
                </div>
                {last && <p className="shrink-0 text-[10px] text-text-soft">{formatDateTime(last.sentAt, lang)}</p>}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
