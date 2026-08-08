import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShieldCheck, Fingerprint } from 'lucide-react'
import Button from '../../components/ui/Button'
import { useAuth } from '../../lib/AuthContext'
import { useLang } from '../../lib/i18n'
import { useDb } from '../../lib/DbContext'

const DEMO_ACCOUNTS = [
  { phone: '0500000001', label: 'ولي أمر — سعود أبو سعود (طفلان)' },
  { phone: '0500000002', label: 'ولي أمر — هند الشهري (طفلة واحدة)' },
  { phone: '0501112223', label: 'مشرف — أ. خالد الحربي (مجموعة الصقور)' },
  { phone: '0501112225', label: 'مدرب — أ. فهد الدوسري (مجموعة الفوارس)' },
  { phone: '0500000099', label: 'إدارة النادي — أ. نورة القحطاني' },
  { phone: '0502223302', label: 'متدرب — سلطان أبو سعود (حساب المتدرب)' },
]

export default function Login() {
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { requestOtp, isBiometricAvailable, loginWithBiometric, lastAccountName } = useAuth()
  const { lang, toggleLang } = useLang()
  const { db } = useDb()

  function submitBiometric() {
    const res = loginWithBiometric()
    if (!res.ok) return
    if (res.session.role === 'admin') return navigate('/admin')
    if (res.session.role === 'staff') return navigate('/staff')
    if (res.session.role === 'trainee') return navigate('/trainee')
    const guardian = db.guardians.find((g) => g.id === res.session.userId)
    navigate(guardian?.traineeIds?.length > 1 ? '/select-trainee' : '/app')
  }

  function submit(e) {
    e.preventDefault()
    const digits = phone.replace(/\D/g, '')
    if (digits.length < 10) {
      setError('الرجاء إدخال رقم جوال صحيح مكوّن من 10 أرقام.')
      return
    }
    const res = requestOtp(digits)
    if (!res.ok) {
      setError(res.error)
      return
    }
    navigate('/verify')
  }

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-brand to-brand-dark px-6 py-10 text-white">
      <button onClick={toggleLang} className="self-end rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
        {lang === 'ar' ? 'English' : 'العربية'}
      </button>

      <div className="mt-10 flex flex-col items-center text-center">
        <div className="flex h-32 w-32 items-center justify-center rounded-3xl bg-white/90 p-3 shadow-lg">
          <img src={`${import.meta.env.BASE_URL}logo.png`} alt="نادي جياد" className="h-full w-full object-contain" />
        </div>
        <p className="mt-4 text-white/80">Jeyad Club — منصة البرامج الصيفية</p>
      </div>

      <div className="mt-10 rounded-3xl bg-white p-6 text-text shadow-xl">
        <h2 className="text-lg font-extrabold">تسجيل الدخول</h2>
        <p className="mt-1 text-sm text-text-soft">أدخل رقم الجوال المسجّل لدى النادي لإرسال رمز التحقق.</p>

        {isBiometricAvailable && (
          <button
            onClick={submitBiometric}
            className="mt-4 flex w-full items-center gap-3 rounded-xl border-2 border-brand bg-brand-tint px-4 py-3 text-start"
          >
            <Fingerprint size={26} className="text-brand" />
            <span className="text-sm font-bold text-brand">الدخول ببصمتك — {lastAccountName}</span>
          </button>
        )}

        <form onSubmit={submit} className="mt-5">
          <label className="mb-1.5 block text-sm font-bold text-text-soft">رقم الجوال</label>
          <input
            type="tel"
            inputMode="numeric"
            dir="ltr"
            placeholder="05xxxxxxxx"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="h-[52px] w-full rounded-xl border border-border px-4 text-center text-lg tracking-widest focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
          {error && <p className="mt-2 text-sm font-bold text-danger">{error}</p>}
          <Button type="submit" className="mt-5 w-full">
            إرسال رمز التحقق
          </Button>
        </form>

        <div className="mt-6 border-t border-border pt-4">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-text-soft">
            <ShieldCheck size={14} /> حسابات تجريبية (بيئة اختبار — لا يوجد إرسال SMS فعلي)
          </p>
          <div className="flex flex-col gap-2">
            {DEMO_ACCOUNTS.map((a) => (
              <button
                key={a.phone}
                onClick={() => setPhone(a.phone)}
                className="rounded-xl border border-border px-3 py-2 text-start text-xs font-bold text-text hover:border-brand hover:bg-brand-tint"
              >
                <span dir="ltr" className="me-2 text-brand">
                  {a.phone}
                </span>
                {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
