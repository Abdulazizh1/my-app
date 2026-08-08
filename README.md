# نادي جياد — Jeyad Club

A responsive web app for managing a summer program club: attendance, early-dismissal
permission requests with QR handoff, appointments, field trips, news/announcements,
a digital honor board with badges, in-app messaging, notifications, and an admin
web dashboard. Built from the Jeyad Club PRD (v2.0) as a live, testable MVP.

**Live demo:** enable GitHub Pages once (Settings → Pages → Source → GitHub
Actions), then every push to this branch redeploys automatically via
`.github/workflows/deploy.yml`.

## Stack

React 19 + Vite + React Router (HashRouter, for static-host-friendly deep
links) + Tailwind CSS v4. No backend: all data lives in a mock "database"
(`src/lib/seed.js` + `src/lib/DbContext.jsx`) persisted to `localStorage`,
seeded with realistic demo data on first load.

This is a deliberate scoping decision — see "What's simulated" below — to get
a real, live, clickable product in front of users fast. It swaps cleanly for a
real backend later since all data access goes through `useDb()` / `useAuth()`.

## Commands

```bash
npm install
npm run dev      # dev server
npm run build    # production build to dist/
npm run preview  # preview the production build locally
```

## Demo accounts

Login uses phone + OTP, but since there's no real SMS gateway the OTP code is
shown directly on screen. The login page lists these accounts:

| Phone | Role |
|---|---|
| `0500000001` | Guardian — سعود أبو سعود (2 trainees, to exercise the trainee-switcher) |
| `0500000002` | Guardian — هند الشهري (1 trainee, honor-board privacy opted out) |
| `0501112223` | مشرف (Supervisor) — أ. خالد الحربي, مجموعة الصقور |
| `0501112225` | مدرب (Trainer/Coach) — أ. فهد الدوسري, مجموعة الفوارس |
| `0500000099` | Club admin — أ. نورة القحطاني (web admin dashboard) |

The two staff accounts share one Staff app (`src/pages/staff/`, routed at
`/staff`) — home/roster, attendance-taking, schedule, messages, profile.
مشرف/مدرب is just a `roleLabel` distinction on the same `staff` record type
(per the PRD glossary, "المشرف" already covers both a group supervisor and an
activity coach); they get identical permissions, scoped to whichever group
they're assigned as `staffId` on in `seed.js`.

## What's simulated (and why)

The PRD (`docs` shared at kickoff) specifies native iOS/Android apps, a
Node/Laravel backend, PostgreSQL, Firebase Cloud Messaging, and an SMS OTP
gateway. None of that is provisionable inside this environment, so:

- **No native app.** This is a mobile-first responsive web app instead —
  works in any phone browser, no App Store review needed to test it.
- **No backend/database.** A mock, localStorage-backed store
  (`src/lib/DbContext.jsx`) stands in. Swapping in a real API later means
  replacing `useDb()`'s implementation, not rewriting the UI.
- **No SMS OTP.** The generated code is shown on screen in a clearly-labeled
  "test environment" banner.
- **No push notifications.** An in-app notification center covers the same
  user-facing behavior.
- **Icons are flat (lucide-react) with color treatment**, not the PRD's
  bespoke soft-3D/claymorphism icon set — that requires a design production
  pipeline (Spline/Blender/Figma 3D) out of scope for a first build.
- **Roles built out in full: Guardian, Staff (supervisor/trainer), and
  Admin.** Trainee and Security/Transport are represented in the data model
  and RBAC matrix but don't have their own dedicated logins/screens yet.
- **Dark mode** is skipped — the PRD itself schedules it for v1.2, not the
  MVP.

## Architecture

```
src/
  lib/
    seed.js         demo data: trainees, guardians, staff, schedule, etc.
    DbContext.jsx    the "database" — localStorage-backed React context
    AuthContext.jsx  phone+OTP session/auth, biometric-login simulation
    i18n.jsx         ar/en strings + RTL/LTR toggle
    format.js        date/time formatting (Gregorian + Latin digits pinned —
                      ar-SA defaults to Hijri/Arabic-Indic digits in Intl)
    hooks.js         useActiveTrainee() etc.
  components/
    ui/              Button, Card, Modal, StatusChip, EmptyState, ...
    layout/          AppShell + BottomNav (guardian), StaffShell (staff), AdminShell (admin)
  pages/             one file per guardian-facing screen
  pages/staff/       one file per staff (supervisor/trainer) screen
  pages/admin/       one file per admin screen
```

Routing is a `HashRouter` (URLs like `/#/app/schedule`) so deep links survive
a static host with no server-side rewrite rules (GitHub Pages can't do
SPA fallback routing).
