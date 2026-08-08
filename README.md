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
| `0502223302` | Trainee — سلطان أبو سعود (own account, no guardian involved) |

The two staff accounts share one Staff app (`src/pages/staff/`, routed at
`/staff`) — home/roster, attendance-taking, schedule, messages, profile. Only
مدرب can add new events/sessions to the group's calendar (`StaffSchedule.jsx`
gates the "+" button on `me.roleLabel === 'مدرب'`) — مشرف and مدرب otherwise
share identical permissions, since they're both just `staff` records with a
different `roleLabel` and group assignment (per the PRD glossary, "المشرف"
already covers both a group supervisor and an activity coach).

**Trainees log in too** (`src/pages/trainee/`, routed at `/trainee`), with
their own phone+OTP account — no impersonation via the guardian's login. Per
the PRD's own RBAC matrix, a trainee can browse everything a guardian can
(schedule, attendance, news, honor board, trips) but can't submit permission
requests, book appointments, or message staff — those stay guardian-only
actions. **Trip participation is the one place trainee and guardian meet:**
a trainee can request to join a trip, but that only creates a `'requested'`
`tripApproval` — their guardian gets notified and must actually approve
(digital consent + health notes) or reject it before a seat is held. Try it:
log in as the trainee above, request a trip, then log in as `0500000001` to
approve or reject it — logging back in as the trainee shows the result. Most
trainee screens reuse the guardian's exact components (`Schedule.jsx`,
`Attendance.jsx`, `Trips.jsx`, `News.jsx`, `HonorBoard.jsx`,
`Notifications.jsx`) since `useActiveTrainee()` resolves the same shape for
both roles — only `TripDetail.jsx` branches on `session.role` for the
approval-flow UI, and `Trips.jsx`/`News.jsx` compute their link base path
(`/app` vs `/trainee`) from the session instead of hardcoding it.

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
- **Roles built out in full: Guardian, Trainee, Staff (supervisor/trainer),
  and Admin.** Security/Transport is represented in the data model and RBAC
  matrix but doesn't have its own dedicated login/screens yet.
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
    layout/          AppShell (guardian), TraineeShell, StaffShell, AdminShell
  pages/             guardian screens; several reused directly for trainee
                     (Schedule, Attendance, Trips, TripDetail, News, HonorBoard, Notifications)
  pages/trainee/     trainee-only screens (Home, Profile) — the rest are reused from pages/
  pages/staff/       one file per staff (supervisor/trainer) screen
  pages/admin/       one file per admin screen
```

Routing is a `HashRouter` (URLs like `/#/app/schedule`) so deep links survive
a static host with no server-side rewrite rules (GitHub Pages can't do
SPA fallback routing).
