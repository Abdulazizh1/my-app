import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Info } from 'lucide-react'
import Button from '../../components/ui/Button'
import { useAuth } from '../../lib/AuthContext'
import { useDb } from '../../lib/DbContext'

export default function VerifyOtp() {
  const { pending, verifyOtp, resendOtp, session } = useAuth()
  const { db } = useDb()
  const navigate = useNavigate()
  const [digits, setDigits] = useState(['', '', '', ''])
  const [error, setError] = useState('')
  const [secondsLeft, setSecondsLeft] = useState(120)
  const inputsRef = useRef([])

  useEffect(() => {
    if (!pending) return
    const tick = setInterval(() => {
      setSecondsLeft(Math.max(0, Math.round((pending.expiresAt - Date.now()) / 1000)))
    }, 500)
    return () => clearInterval(tick)
  }, [pending])

  // `pending` is cleared on successful verification too (right before we navigate away),
  // so avoid touching `pending.*` below once that happens instead of redirecting to /login.
  if (!pending) return session ? null : <Navigate to="/login" replace />

  function updateDigit(i, val) {
    if (!/^\d?$/.test(val)) return
    const next = [...digits]
    next[i] = val
    setDigits(next)
    if (val && i < 3) inputsRef.current[i + 1]?.focus()
    if (next.every((d) => d !== '')) attemptVerify(next.join(''))
  }

  function attemptVerify(code) {
    const res = verifyOtp(code)
    if (!res.ok) {
      setError(res.error)
      setDigits(['', '', '', ''])
      inputsRef.current[0]?.focus()
      return
    }
    if (res.session.role === 'admin') return navigate('/admin')
    if (res.session.role === 'staff') return navigate('/staff')
    if (res.session.role === 'trainee') return navigate('/trainee')
    const guardian = db.guardians.find((g) => g.id === res.session.userId)
    navigate(guardian?.traineeIds?.length > 1 ? '/select-trainee' : '/app')
  }

  function handleResend() {
    resendOtp()
    setDigits(['', '', '', ''])
    setError('')
    inputsRef.current[0]?.focus()
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-app-bg px-6 py-10">
      <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-xl">
        <h1 className="text-lg font-extrabold text-text">أدخل رمز التحقق</h1>
        <p dir="ltr" className="mt-1 text-sm text-text-soft">
          {pending.phone}
        </p>

        <div className="mt-4 flex items-start gap-2 rounded-xl bg-brand-tint p-3 text-start">
          <Info size={16} className="mt-0.5 shrink-0 text-brand" />
          <p className="text-xs font-bold text-brand">
            بيئة تجريبية: رمز التحقق هو <span dir="ltr" className="text-base">{pending.code}</span> (لا يُرسل SMS فعلي)
          </p>
        </div>

        <div dir="ltr" className="mt-6 flex justify-center gap-3">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => (inputsRef.current[i] = el)}
              value={d}
              onChange={(e) => updateDigit(i, e.target.value)}
              inputMode="numeric"
              maxLength={1}
              className="h-14 w-12 rounded-xl border-2 border-border text-center text-2xl font-extrabold focus:border-brand focus:outline-none"
            />
          ))}
        </div>

        {error && <p className="mt-3 text-sm font-bold text-danger">{error}</p>}

        <p className="mt-5 text-sm text-text-soft">
          {secondsLeft > 0 ? (
            <>ينتهي الرمز خلال {secondsLeft} ثانية</>
          ) : (
            <button onClick={handleResend} className="font-bold text-brand">
              إعادة إرسال الرمز
            </button>
          )}
        </p>

        <Button variant="ghost" className="mt-3 w-full" onClick={() => navigate('/login')}>
          تغيير رقم الجوال
        </Button>
      </div>
    </div>
  )
}
