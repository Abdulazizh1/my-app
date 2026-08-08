// Force the Gregorian calendar + Latin digits — ar-SA defaults to the Hijri
// calendar and Arabic-Indic digits in Intl, which would clash with the
// Gregorian ISO dates stored throughout the app.
const LOCALE = { ar: 'ar-SA-u-ca-gregory-nu-latn', en: 'en-US' }

export function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

export function addDays(iso, n) {
  const d = new Date(iso + 'T00:00:00')
  d.setDate(d.getDate() + n)
  return d.toISOString().slice(0, 10)
}

// Sunday-start week index used across the club (0=Sun ... 4=Thu are program days)
export function weekdayIndex(iso) {
  return new Date(iso + 'T00:00:00').getDay()
}

export function startOfWeek(iso) {
  return addDays(iso, -weekdayIndex(iso))
}

const AR_DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
const EN_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export function dayName(iso, lang = 'ar') {
  const idx = weekdayIndex(iso)
  return lang === 'ar' ? AR_DAYS[idx] : EN_DAYS[idx]
}

export function formatDate(iso, lang = 'ar') {
  const d = new Date(iso + 'T00:00:00')
  return new Intl.DateTimeFormat(LOCALE[lang], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d)
}

export function formatDateShort(iso, lang = 'ar') {
  const d = new Date(iso + 'T00:00:00')
  return new Intl.DateTimeFormat(LOCALE[lang], {
    day: 'numeric',
    month: 'short',
  }).format(d)
}

export function formatTime(hhmm, lang = 'ar') {
  const [h, m] = hhmm.split(':').map(Number)
  const d = new Date()
  d.setHours(h, m, 0, 0)
  return new Intl.DateTimeFormat(LOCALE[lang], {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(d)
}

export function formatDateTime(iso, lang = 'ar') {
  const d = new Date(iso)
  return new Intl.DateTimeFormat(LOCALE[lang], {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(d)
}

export function timeUntil(iso, lang = 'ar') {
  const diffMs = new Date(iso).getTime() - Date.now()
  const mins = Math.round(diffMs / 60000)
  if (mins <= 0) return lang === 'ar' ? 'الآن' : 'now'
  if (mins < 60) return lang === 'ar' ? `بعد ${mins} دقيقة` : `in ${mins}m`
  const hrs = Math.round(mins / 60)
  return lang === 'ar' ? `بعد ${hrs} ساعة` : `in ${hrs}h`
}
