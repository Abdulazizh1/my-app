import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useDb } from './DbContext'

const SESSION_KEY = 'jeyad_session'
const OTP_TTL_MS = 120 * 1000
const LOCK_MS = 15 * 60 * 1000
const MAX_ATTEMPTS = 5

const AuthCtx = createContext(null)

function findAccountByPhone(db, phone) {
  const guardian = db.guardians.find((g) => g.phone === phone)
  if (guardian) return { role: 'guardian', id: guardian.id, name: guardian.name }
  const staffMember = db.staff.find((s) => s.phone === phone)
  if (staffMember) return { role: staffMember.isAdmin ? 'admin' : 'staff', id: staffMember.id, name: staffMember.name }
  const trainee = db.trainees.find((t) => t.phone === phone)
  if (trainee) return { role: 'trainee', id: trainee.id, name: trainee.name }
  return null
}

function activeTraineeIdFor(account, db) {
  if (account.role === 'guardian') return db.guardians.find((g) => g.id === account.id)?.traineeIds?.[0] ?? null
  if (account.role === 'trainee') return account.id
  return null
}

export function AuthProvider({ children }) {
  const { db, mutate } = useDb()
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
    } catch {
      return null
    }
  })
  const [pending, setPending] = useState(null) // { phone, code, expiresAt, attempts, lockUntil, account }

  useEffect(() => {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    else localStorage.removeItem(SESSION_KEY)
  }, [session])

  const requestOtp = useCallback(
    (phone) => {
      const account = findAccountByPhone(db, phone)
      if (!account) {
        return { ok: false, error: 'رقم الجوال غير مسجّل لدى نادي جياد. يرجى التواصل مع الإدارة.' }
      }
      const code = String(Math.floor(1000 + Math.random() * 9000))
      setPending({ phone, code, expiresAt: Date.now() + OTP_TTL_MS, attempts: 0, lockUntil: null, account })
      return { ok: true, code }
    },
    [db],
  )

  const verifyOtp = useCallback(
    (code) => {
      if (!pending) return { ok: false, error: 'لم يتم إرسال رمز تحقق بعد.' }
      if (pending.lockUntil && Date.now() < pending.lockUntil) {
        const mins = Math.ceil((pending.lockUntil - Date.now()) / 60000)
        return { ok: false, error: `تم حظر المحاولات مؤقتاً. حاول مجدداً خلال ${mins} دقيقة.` }
      }
      if (Date.now() > pending.expiresAt) {
        return { ok: false, error: 'انتهت صلاحية الرمز. اطلب رمزاً جديداً.' }
      }
      if (code !== pending.code) {
        const attempts = pending.attempts + 1
        const lockUntil = attempts >= MAX_ATTEMPTS ? Date.now() + LOCK_MS : null
        setPending({ ...pending, attempts, lockUntil })
        return {
          ok: false,
          error: lockUntil ? 'تجاوزت عدد المحاولات المسموح. تم الحظر لمدة 15 دقيقة.' : `رمز غير صحيح (المحاولة ${attempts} من ${MAX_ATTEMPTS}).`,
        }
      }
      const { account } = pending
      const newSession = {
        role: account.role,
        userId: account.id,
        name: account.name,
        activeTraineeId: activeTraineeIdFor(account, db),
        loginAt: new Date().toISOString(),
      }
      setSession(newSession)
      setPending(null)
      localStorage.setItem('jeyad_last_account', JSON.stringify({ phone: pending.phone, userId: account.id, role: account.role, name: account.name }))
      return { ok: true, session: newSession }
    },
    [pending, db],
  )

  const lastAccount = (() => {
    try {
      return JSON.parse(localStorage.getItem('jeyad_last_account') || 'null')
    } catch {
      return null
    }
  })()
  const isBiometricAvailable = Boolean(lastAccount && db.biometricByUser?.[lastAccount.userId])

  const loginWithBiometric = useCallback(() => {
    if (!lastAccount || !db.biometricByUser?.[lastAccount.userId]) return { ok: false }
    const newSession = {
      role: lastAccount.role,
      userId: lastAccount.userId,
      name: lastAccount.name,
      activeTraineeId: activeTraineeIdFor({ role: lastAccount.role, id: lastAccount.userId }, db),
      loginAt: new Date().toISOString(),
    }
    setSession(newSession)
    return { ok: true, session: newSession }
  }, [lastAccount, db])

  const resendOtp = useCallback(() => {
    if (!pending) return { ok: false }
    const code = String(Math.floor(1000 + Math.random() * 9000))
    setPending({ ...pending, code, expiresAt: Date.now() + OTP_TTL_MS, attempts: 0, lockUntil: null })
    return { ok: true, code }
  }, [pending])

  const selectTrainee = useCallback((traineeId) => {
    setSession((s) => (s ? { ...s, activeTraineeId: traineeId } : s))
  }, [])

  const logout = useCallback(() => {
    setSession(null)
    setPending(null)
  }, [])

  const setBiometric = useCallback(
    (enabled) => {
      if (!session) return
      mutate((d) => {
        d.biometricByUser = d.biometricByUser || {}
        d.biometricByUser[session.userId] = enabled
      })
    },
    [session, mutate],
  )

  const value = {
    session,
    pending,
    requestOtp,
    verifyOtp,
    resendOtp,
    selectTrainee,
    logout,
    setBiometric,
    isBiometricEnabled: session ? Boolean(db.biometricByUser?.[session.userId]) : false,
    isBiometricAvailable,
    loginWithBiometric,
    lastAccountName: lastAccount?.name ?? null,
  }

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthCtx)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
