import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const STRINGS = {
  ar: {
    appName: 'نادي جياد',
    tagline: 'منصة البرامج الصيفية',
    nav_home: 'الرئيسية',
    nav_notifications: 'الإشعارات',
    nav_profile: 'الملف الشخصي',
    nav_more: 'المزيد',
    nav_messages: 'الرسائل',
    home: 'الرئيسية',
    schedule: 'الجدول',
    attendance: 'الحضور',
    permissions: 'الاستئذان',
    appointments: 'حجز موعد',
    trips: 'الرحلات',
    news: 'الأخبار',
    honorBoard: 'لوحة التكريم',
    messages: 'الرسائل',
    notifications: 'الإشعارات',
    profile: 'الملف الشخصي',
    more: 'المزيد',
    login: 'تسجيل الدخول',
    logout: 'تسجيل الخروج',
    demoAccounts: 'حسابات تجريبية',
    switchTrainee: 'تبديل المتدرب',
    admin: 'لوحة التحكم الإدارية',
    language: 'اللغة',
  },
  en: {
    appName: 'Jeyad Club',
    tagline: 'Summer Programs Platform',
    nav_home: 'Home',
    nav_notifications: 'Notifications',
    nav_profile: 'Profile',
    nav_more: 'More',
    nav_messages: 'Messages',
    home: 'Home',
    schedule: 'Schedule',
    attendance: 'Attendance',
    permissions: 'Permissions',
    appointments: 'Appointments',
    trips: 'Trips',
    news: 'News',
    honorBoard: 'Honor Board',
    messages: 'Messages',
    notifications: 'Notifications',
    profile: 'Profile',
    more: 'More',
    login: 'Login',
    logout: 'Log out',
    demoAccounts: 'Demo accounts',
    switchTrainee: 'Switch trainee',
    admin: 'Admin Dashboard',
    language: 'Language',
  },
}

const LangContext = createContext(null)

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('jeyad_lang') || 'ar')

  useEffect(() => {
    localStorage.setItem('jeyad_lang', lang)
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])

  const value = useMemo(
    () => ({
      lang,
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      t: (key) => STRINGS[lang][key] ?? STRINGS.ar[key] ?? key,
      toggleLang: () => setLang((l) => (l === 'ar' ? 'en' : 'ar')),
      setLang,
    }),
    [lang],
  )

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang() {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useLang must be used within LangProvider')
  return ctx
}
