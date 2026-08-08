import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Award, Bus, CalendarClock, HelpCircle, FileText, ShieldCheck, Info, Star, PhoneCall, ChevronLeft } from 'lucide-react'
import Card from '../components/ui/Card'
import Modal from '../components/ui/Modal'
import IconTile from '../components/ui/IconTile'

const SHORTCUTS = [
  { to: '/app/honor-board', icon: Award, label: 'لوحة التكريم', color: '#E0A21B' },
  { to: '/app/trips', icon: Bus, label: 'الرحلات', color: '#F1731F' },
  { to: '/app/appointments', icon: CalendarClock, label: 'حجز موعد', color: '#0B6E5F' },
]

const INFO_PAGES = {
  support: {
    title: 'الدعم الفني',
    body: 'لأي استفسار تقني يمكنكم التواصل مع فريق الدعم عبر الرقم الموحد 8001234567 أو عبر الرسائل داخل التطبيق مع إدارة النادي، من الأحد إلى الخميس، 8ص - 3ظ.',
  },
  faq: {
    title: 'الأسئلة الشائعة',
    body: 'كيف أقدّم طلب استئذان؟ من الشاشة الرئيسية اختر «الاستئذان» ثم «طلب جديد».\n\nكيف أفعّل الدخول بالبصمة؟ من الملف الشخصي > الأمان > الدخول بالبصمة.\n\nهل يمكن تعديل رقم الجوال؟ نعم، من الملف الشخصي، وتخضع التعديلات الحساسة لاعتماد الإدارة.',
  },
  privacy: {
    title: 'سياسة الخصوصية',
    body: 'يلتزم نادي جياد بحماية بيانات المتدربين وأولياء الأمور وفق نظام حماية البيانات الشخصية السعودي (PDPL). لا تتم مشاركة أي بيانات مع أطراف ثالثة لأغراض تسويقية، ويقتصر جمع البيانات على ما يلزم لتقديم الخدمة.',
  },
  terms: {
    title: 'الشروط والأحكام',
    body: 'باستخدامكم تطبيق نادي جياد فإنكم توافقون على الالتزام بلوائح النادي الداخلية، وعلى صحة البيانات المُدخلة، وعلى المسؤولية الكاملة عند الموافقة على الاستئذان أو المشاركة في الرحلات الميدانية.',
  },
  about: {
    title: 'عن النادي',
    body: 'نادي جياد هو منصة رقمية تربط إدارة البرامج الصيفية بالمتدربين وأولياء أمورهم، وتشمل مسارات رياضية وعلمية وفروسية وثقافية متنوعة تهدف لصقل مهارات المتدربين خلال الإجازة الصيفية.',
  },
}

export default function More() {
  const [open, setOpen] = useState(null)
  const [rating, setRating] = useState(0)

  return (
    <div>
      <h1 className="mb-4 text-xl font-extrabold text-text">المزيد</h1>

      <div className="mb-5 grid grid-cols-3 gap-3">
        {SHORTCUTS.map((s) => (
          <Link key={s.to} to={s.to} className="flex flex-col items-center gap-2 rounded-2xl bg-white p-3 text-center shadow-sm">
            <IconTile icon={s.icon} color={s.color} />
            <span className="text-xs font-bold text-text">{s.label}</span>
          </Link>
        ))}
      </div>

      <Card className="flex flex-col divide-y divide-border">
        <MenuRow icon={PhoneCall} label="الدعم الفني" onClick={() => setOpen('support')} />
        <MenuRow icon={HelpCircle} label="الأسئلة الشائعة" onClick={() => setOpen('faq')} />
        <MenuRow icon={ShieldCheck} label="سياسة الخصوصية" onClick={() => setOpen('privacy')} />
        <MenuRow icon={FileText} label="الشروط والأحكام" onClick={() => setOpen('terms')} />
        <MenuRow icon={Info} label="عن النادي" onClick={() => setOpen('about')} />
        <MenuRow icon={Star} label="تقييم التطبيق" onClick={() => setOpen('rate')} />
      </Card>

      <Modal open={Boolean(open) && open !== 'rate'} onClose={() => setOpen(null)} title={open && INFO_PAGES[open]?.title}>
        <p className="whitespace-pre-line text-sm leading-7 text-text-soft">{open && INFO_PAGES[open]?.body}</p>
      </Modal>

      <Modal open={open === 'rate'} onClose={() => setOpen(null)} title="تقييم التطبيق">
        <div className="flex flex-col items-center gap-4 py-2">
          <div className="flex gap-2" dir="ltr">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} onClick={() => setRating(n)}>
                <Star size={32} className={n <= rating ? 'fill-accent text-accent' : 'text-border'} />
              </button>
            ))}
          </div>
          {rating > 0 && <p className="font-bold text-brand">شكراً لتقييمك نادي جياد! 🌟</p>}
        </div>
      </Modal>
    </div>
  )
}

function MenuRow({ icon: Icon, label, onClick }) {
  return (
    <button onClick={onClick} className="flex items-center justify-between py-3.5 text-sm font-bold text-text">
      <span className="flex items-center gap-3">
        <Icon size={18} className="text-brand" /> {label}
      </span>
      <ChevronLeft size={16} className="text-text-soft" />
    </button>
  )
}
