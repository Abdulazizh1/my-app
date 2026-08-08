# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

"نادي جياد" (Jeyad Club) — a responsive web app for managing a summer youth
program club: attendance, early-dismissal permission requests (with QR
handoff codes), supervisor appointments, field trips with digital consent,
news/announcements, a digital honor board with badges, in-app messaging,
notifications, and a web admin dashboard. See `README.md` for the full
feature list and the deliberate scope simplifications vs. the original PRD.

RTL-first, Arabic primary / English secondary via a language toggle
(`src/lib/i18n.jsx`). Brand colors and design tokens are defined in
`src/index.css` under `@theme` (Tailwind v4 CSS-first config) — use the
`bg-brand`, `text-accent`, `bg-app-bg` etc. utility classes rather than raw
hex values.

The real club logo lives in `public/logo.png` (transparent, trimmed to
content) and `public/logo-square.png` (padded square, used as the favicon).
Reference public assets in JSX as `` `${import.meta.env.BASE_URL}logo.png` ``,
not a hardcoded `/logo.png` — the Vite `base: '/my-app/'` config only gets
applied to raw string literals in `index.html`, not to strings inside JS/JSX.

## Commands

```bash
npm run dev       # dev server (localhost:5173)
npm run build     # production build to dist/
npm run preview   # serve the production build locally
```

No test suite or linter config beyond the default oxlint from the Vite
template (`npm run lint`).

## Data layer — there is no backend

All app data (trainees, guardians, staff, schedule, attendance, permission
requests, trips, news, badges, messages, notifications) lives in one JS
object held by `DbProvider` (`src/lib/DbContext.jsx`), persisted to
`localStorage`, and seeded on first load from `src/lib/seed.js`.

- Read: `const { db } = useDb()`, then plain array `.filter()`/`.find()`.
- Write: `const { mutate } = useDb(); mutate(draft => { draft.trips.push(...) })`
  — `mutate` clones the whole state via `structuredClone`, so just mutate
  `draft` directly (Immer-style ergonomics without the dependency).
- Auth/session is separate, in `src/lib/AuthContext.jsx` (`useAuth()`):
  phone+OTP login (OTP is generated client-side and shown on screen — there's
  no SMS gateway), a biometric-login simulation gated by a per-user flag in
  `db.biometricByUser`, and `session.activeTraineeId` — the trainee currently
  in view: the guardian's selected child, or the trainee's own id when
  `role === 'trainee'` (set by `activeTraineeIdFor()`). `useActiveTrainee()`
  (`src/lib/hooks.js`) resolves `{trainee, guardian, siblings, track, group,
  staff}` off that id for both roles, which is what lets guardian-built pages
  (`Schedule`, `Attendance`, `Trips`, `TripDetail`, `News`, `HonorBoard`,
  `Notifications`) be reused as-is under `/trainee/*` — don't hardcode
  `/app/...` links in those files; branch on `session.role` for the base path
  (see `Trips.jsx`/`News.jsx`) instead. Role is derived from which array the
  phone number matches (`db.guardians` → `'guardian'`, `db.trainees` →
  `'trainee'`, `db.staff` → `'staff'` or `'admin'` if `isAdmin`) — there's no
  separate `role` field to keep in sync.
- Four login-capable roles today: guardian (`/app`), trainee (`/trainee` —
  own account, not guardian impersonation; per the PRD RBAC matrix they can
  browse but can't submit permission requests, book appointments, or message
  staff — those stay guardian-only), staff (`/staff` — covers both
  مشرف/supervisor and مدرب/trainer via a `roleLabel` field on the same
  `staff` record; identical permissions except only مدرب can add sessions to
  the calendar, see `StaffSchedule.jsx`), and admin (`/admin`).
- **Trip approval is a two-party flow, not a single consent.** A trainee
  requesting a trip only creates a `tripApproval` with `status: 'requested'`
  — no seat is held. The guardian is notified and must actually approve
  (which requires the health-notes + legal-consent step, same as when a
  guardian starts the flow directly) or reject it; only then does status
  become `'approved'`/`'waitlist'`/`'rejected'`. `TripDetail.jsx` branches
  its entire render on `session.role === 'trainee'` vs the approval's
  `status` to show the right one of: request button, "awaiting parent"
  status, the parent's approve/reject card, or the final outcome.

If a real backend ever gets built, the intended seam is `useDb()` /
`useAuth()` — swap their implementations for API calls and the page
components shouldn't need to change much.

## Dates

`ar-SA` defaults to the Hijri calendar and Arabic-Indic digits in `Intl`,
which silently breaks any date grid built from Gregorian ISO date strings
(the calendar header says one thing, the day cells say another — this
happened once already, see `src/lib/format.js`). Always format dates through
the helpers in `src/lib/format.js` (`formatDate`, `formatDateShort`,
`formatDateTime`, `formatTime`) rather than calling `Intl.DateTimeFormat`
directly with `'ar-SA'` — they pin `ar-SA-u-ca-gregory-nu-latn`.

## Routing

`HashRouter` (`src/main.jsx`), not `BrowserRouter` — GitHub Pages is a static
host with no server-side rewrite, so hash routing is what keeps deep links
(e.g. a shared link to `/app/trips/trip-science`) working after a refresh.
`vite.config.js` sets `base: '/my-app/'` to match the GitHub Pages path
(`<owner>.github.io/my-app/`); if the repo is ever renamed, update both.

## Deployment

`.github/workflows/deploy.yml` builds and deploys to GitHub Pages on every
push to this branch (and `main`). GitHub Pages itself needs to be pointed at
"GitHub Actions" as its source once, in the repo's Settings → Pages — that
one-time toggle isn't scriptable via the GitHub App token available in this
environment (repo-admin-scoped calls return 403).

## Known simplifications vs. the PRD

See the "What's simulated" section of `README.md` — no native app, no real
backend/SMS/push, flat icons instead of the PRD's 3D icon system, and only
Guardian, Trainee, Staff, and Admin roles have full UIs (Security/Transport
is modeled in the data but not yet given its own login).
