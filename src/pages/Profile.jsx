import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Fingerprint, KeyRound, Languages, ShieldQuestion, LogOut, HeartPulse, Edit3, Trash2 } from 'lucide-react'
import Card from '../components/ui/Card'
import Avatar from '../components/ui/Avatar'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import { useAuth } from '../lib/AuthContext'
import { useDb } from '../lib/DbContext'
import { useActiveTrainee } from '../lib/hooks'
import { useLang } from '../lib/i18n'

export default function Profile() {
  const { logout, isBiometricEnabled, setBiometric } = useAuth()
  const { mutate } = useDb()
  const { trainee, guardian, track, group, staff } = useActiveTrainee()
  const { lang, toggleLang, t } = useLang()
  const navigate = useNavigate()

  const [editOpen, setEditOpen] = useState(false)
  const [phone, setPhone] = useState(guardian?.phone ?? '')
  const [email, setEmail] = useState(guardian?.email ?? '')
  const [pwOpen, setPwOpen] = useState(false)
  const [emergencyOpen, setEmergencyOpen] = useState(false)
  const [health, setHealth] = useState(trainee?.healthNotes ?? '')
  const [contact, setContact] = useState(trainee?.emergencyContact ?? '')
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [toast, setToast] = useState('')

  function saveContact() {
    mutate((d) => {
      const g = d.guardians.find((x) => x.id === guardian.id)
      g.phone = phone
      g.email = email
    })
    setEditOpen(false)
    flash('تم إرسال طلب التعديل، وسيتم اعتماده من إدارة النادي.')
  }

  function saveEmergency() {
    mutate((d) => {
      const tr = d.trainees.find((x) => x.id === trainee.id)
      tr.healthNotes = health
      tr.emergencyContact = contact
    })
    setEmergencyOpen(false)
    flash('تم حفظ بيانات الطوارئ.')
  }

  function togglePublicConsent() {
    mutate((d) => {
      const tr = d.trainees.find((x) => x.id === trainee.id)
      tr.publicConsent = !tr.publicConsent
    })
  }

  function toggleNotif(key) {
    mutate((d) => {
      const g = d.guardians.find((x) => x.id === guardian.id)
      g.privacy[key] = !g.privacy[key]
    })
  }

  function flash(msg) {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  return (
    <div>
      <h1 className="mb-4 text-xl font-extrabold text-text">الملف الشخصي</h1>

      {toast && <div className="mb-3 rounded-xl bg-brand-tint px-3 py-2 text-center text-sm font-bold text-brand">{toast}</div>}

      <Card className="items-center gap-2 text-center">
        <Avatar name={trainee?.name} color={trainee?.color} size={72} />
        <p className="text-lg font-extrabold text-text">{trainee?.name}</p>
        <p className="text-sm text-text-soft">{track?.name} · {group?.name}</p>
        <p className="text-xs text-text-soft">المشرف: {staff?.name ?? '—'}</p>
      </Card>

      <SectionTitle>بيانات ولي الأمر</SectionTitle>
      <Card className="flex flex-col gap-2">
        <Row label="الاسم" value={guardian?.name} />
        <Row label="الجوال" value={guardian?.phone} dir="ltr" />
        <Row label="البريد الإلكتروني" value={guardian?.email} dir="ltr" />
        <Button variant="outline" className="mt-2" onClick={() => setEditOpen(true)}>
          <Edit3 size={16} /> تعديل البيانات
        </Button>
      </Card>

      <SectionTitle>الأمان</SectionTitle>
      <Card className="flex flex-col divide-y divide-border">
        <ToggleRow icon={Fingerprint} label="الدخول بالبصمة" checked={isBiometricEnabled} onChange={(v) => setBiometric(v)} />
        <button onClick={() => setPwOpen(true)} className="flex items-center gap-3 py-3 text-sm font-bold text-text">
          <KeyRound size={18} className="text-brand" /> تغيير كلمة المرور
        </button>
      </Card>

      <SectionTitle>الخصوصية</SectionTitle>
      <Card className="flex flex-col divide-y divide-border">
        <ToggleRow label="نشر الاسم والصورة في لوحة التكريم" checked={Boolean(trainee?.publicConsent)} onChange={togglePublicConsent} />
        <ToggleRow label="إشعارات الحضور والانصراف" checked={Boolean(guardian?.privacy.notifyAttendance)} onChange={() => toggleNotif('notifyAttendance')} />
        <ToggleRow label="إشعارات SMS" checked={Boolean(guardian?.privacy.notifySms)} onChange={() => toggleNotif('notifySms')} />
      </Card>

      <SectionTitle>بيانات الطوارئ</SectionTitle>
      <Card className="flex flex-col gap-2">
        <Row label="حالات صحية / حساسية" value={trainee?.healthNotes || 'لا يوجد'} />
        <Row label="جهة اتصال بديلة" value={trainee?.emergencyContact} dir="ltr" />
        <Button variant="outline" className="mt-2" onClick={() => setEmergencyOpen(true)}>
          <HeartPulse size={16} /> تحديث بيانات الطوارئ
        </Button>
      </Card>

      <SectionTitle>عام</SectionTitle>
      <Card className="flex flex-col divide-y divide-border">
        <button onClick={toggleLang} className="flex items-center justify-between py-3 text-sm font-bold text-text">
          <span className="flex items-center gap-3">
            <Languages size={18} className="text-brand" /> {t('language')}
          </span>
          <span className="text-text-soft">{lang === 'ar' ? 'العربية' : 'English'}</span>
        </button>
        <button onClick={() => navigate('/app/more')} className="flex items-center gap-3 py-3 text-sm font-bold text-text">
          <ShieldQuestion size={18} className="text-brand" /> الدعم والمساعدة
        </button>
        <button onClick={() => setDeleteOpen(true)} className="flex items-center gap-3 py-3 text-sm font-bold text-danger">
          <Trash2 size={18} /> طلب حذف الحساب والبيانات
        </button>
      </Card>

      <Button variant="danger" className="mt-5 w-full" onClick={logout}>
        <LogOut size={16} /> {t('logout')}
      </Button>

      {/* Edit contact modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="تعديل البيانات">
        <div className="flex flex-col gap-3">
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-text-soft">رقم الجوال</span>
            <input dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} className="input" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-text-soft">البريد الإلكتروني</span>
            <input dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
          </label>
          <p className="text-xs text-text-soft">التغييرات الحساسة تخضع لاعتماد إدارة النادي قبل التفعيل الكامل.</p>
          <Button onClick={saveContact}>حفظ</Button>
        </div>
      </Modal>

      {/* Password modal */}
      <Modal open={pwOpen} onClose={() => setPwOpen(false)} title="تغيير كلمة المرور">
        <div className="flex flex-col gap-3">
          <input type="password" placeholder="كلمة المرور الحالية" className="input" />
          <input type="password" placeholder="كلمة المرور الجديدة" className="input" />
          <Button
            onClick={() => {
              setPwOpen(false)
              flash('تم تحديث كلمة المرور بنجاح.')
            }}
          >
            تحديث كلمة المرور
          </Button>
        </div>
      </Modal>

      {/* Emergency modal */}
      <Modal open={emergencyOpen} onClose={() => setEmergencyOpen(false)} title="بيانات الطوارئ">
        <div className="flex flex-col gap-3">
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-text-soft">حالات صحية أو حساسية غذائية</span>
            <textarea value={health} onChange={(e) => setHealth(e.target.value)} className="input h-20 resize-none py-2" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-text-soft">جهة اتصال بديلة</span>
            <input dir="ltr" value={contact} onChange={(e) => setContact(e.target.value)} className="input" />
          </label>
          <Button onClick={saveEmergency}>حفظ</Button>
        </div>
      </Modal>

      {/* Delete account modal */}
      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="طلب حذف الحساب">
        <p className="text-sm text-text-soft">
          سيتم إرسال طلبك لإدارة النادي لحذف الحساب وجميع البيانات المرتبطة به وفق سياسة حماية البيانات الشخصية (PDPL). لا يمكن التراجع عن هذا الإجراء بعد اعتماده.
        </p>
        <Button
          variant="danger"
          className="mt-4 w-full"
          onClick={() => {
            setDeleteOpen(false)
            flash('تم إرسال طلب الحذف إلى الإدارة.')
          }}
        >
          تأكيد إرسال طلب الحذف
        </Button>
      </Modal>
    </div>
  )
}

function SectionTitle({ children }) {
  return <h2 className="mb-2 mt-5 text-sm font-extrabold text-text-soft">{children}</h2>
}

function Row({ label, value, dir }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-text-soft">{label}</span>
      <span dir={dir} className="font-bold text-text">
        {value || '—'}
      </span>
    </div>
  )
}

function ToggleRow({ icon: Icon, label, checked, onChange }) {
  return (
    <div className="flex items-center justify-between py-3 text-sm font-bold text-text">
      <span className="flex items-center gap-3">
        {Icon && <Icon size={18} className="text-brand" />} {label}
      </span>
      <button
        onClick={() => onChange(!checked)}
        className={`h-6 w-11 rounded-full transition-colors ${checked ? 'bg-brand' : 'bg-black/10'}`}
        aria-pressed={checked}
      >
        <span className={`block h-5 w-5 translate-y-0.5 rounded-full bg-white shadow transition-transform ${checked ? '-translate-x-0.5' : '-translate-x-5'}`} />
      </button>
    </div>
  )
}
