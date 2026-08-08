import { useMemo, useState } from 'react'
import { Send, ChevronRight, MessageCircle } from 'lucide-react'
import Avatar from '../../components/ui/Avatar'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import { useDb } from '../../lib/DbContext'
import { useAuth } from '../../lib/AuthContext'
import { useLang } from '../../lib/i18n'
import { formatDateTime } from '../../lib/format'

export default function StaffMessages() {
  const { db, mutate } = useDb()
  const { session } = useAuth()
  const { lang } = useLang()
  const [activeId, setActiveId] = useState(null)
  const [text, setText] = useState('')

  const conversations = useMemo(() => db.conversations.filter((c) => c.staffId === session.userId), [db, session])
  const active = conversations.find((c) => c.id === activeId)
  const activeGuardian = active ? db.guardians.find((g) => g.id === active.guardianId) : null
  const activeMessages = useMemo(
    () => (active ? db.messages.filter((m) => m.conversationId === active.id).sort((a, b) => new Date(a.sentAt) - new Date(b.sentAt)) : []),
    [db, active],
  )

  function lastMessage(conv) {
    const msgs = db.messages.filter((m) => m.conversationId === conv.id)
    return msgs[msgs.length - 1]
  }

  function send() {
    if (!text.trim()) return
    mutate((d) => {
      d.messages.push({
        id: `msg-${Date.now()}`,
        conversationId: active.id,
        senderRole: 'staff',
        text: text.trim(),
        attachments: [],
        sentAt: new Date().toISOString(),
        readAt: null,
      })
    })
    setText('')
  }

  if (active) {
    return (
      <div className="flex h-[calc(100vh-7rem)] flex-col">
        <div className="mb-3 flex items-center gap-3">
          <button onClick={() => setActiveId(null)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm">
            <ChevronRight size={20} />
          </button>
          <Avatar name={activeGuardian?.name} color="#0B6E5F" size={40} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-extrabold text-text">{activeGuardian?.name}</p>
            <p className="truncate text-xs text-text-soft">ولي أمر</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto rounded-2xl bg-white p-4">
          <div className="flex flex-col gap-3">
            {activeMessages.map((m) => (
              <div key={m.id} className={`flex ${m.senderRole === 'staff' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${m.senderRole === 'staff' ? 'bg-brand text-white' : 'bg-app-bg text-text'}`}>
                  {m.text}
                  <p className={`mt-1 text-[10px] ${m.senderRole === 'staff' ? 'text-white/70' : 'text-text-soft'}`}>{formatDateTime(m.sentAt, lang)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder="اكتب رسالتك..."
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
            const guardian = db.guardians.find((g) => g.id === c.guardianId)
            const last = lastMessage(c)
            return (
              <button key={c.id} onClick={() => setActiveId(c.id)} className="flex items-center gap-3 rounded-2xl bg-white p-3 text-start shadow-sm">
                <Avatar name={guardian?.name} color="#0B6E5F" size={48} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-extrabold text-text">{guardian?.name}</p>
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
