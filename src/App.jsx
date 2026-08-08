import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './lib/AuthContext'

import AppShell from './components/layout/AppShell'
import AdminShell from './components/layout/AdminShell'
import StaffShell from './components/layout/StaffShell'
import TraineeShell from './components/layout/TraineeShell'

import Login from './pages/auth/Login'
import VerifyOtp from './pages/auth/VerifyOtp'
import SelectTrainee from './pages/auth/SelectTrainee'

import Home from './pages/Home'
import Schedule from './pages/Schedule'
import Attendance from './pages/Attendance'
import Permissions from './pages/Permissions'
import Appointments from './pages/Appointments'
import Trips from './pages/Trips'
import TripDetail from './pages/TripDetail'
import News from './pages/News'
import NewsDetail from './pages/NewsDetail'
import HonorBoard from './pages/HonorBoard'
import Messages from './pages/Messages'
import Notifications from './pages/Notifications'
import Profile from './pages/Profile'
import More from './pages/More'

import AdminDashboard from './pages/admin/AdminDashboard'
import AdminUsers from './pages/admin/AdminUsers'
import AdminPermissions from './pages/admin/AdminPermissions'
import AdminNews from './pages/admin/AdminNews'
import AdminTrips from './pages/admin/AdminTrips'
import AdminBadges from './pages/admin/AdminBadges'
import AdminReports from './pages/admin/AdminReports'

import StaffHome from './pages/staff/StaffHome'
import StaffAttendance from './pages/staff/StaffAttendance'
import StaffSchedule from './pages/staff/StaffSchedule'
import StaffMessages from './pages/staff/StaffMessages'
import StaffProfile from './pages/staff/StaffProfile'

import TraineeHome from './pages/trainee/TraineeHome'
import TraineeProfile from './pages/trainee/TraineeProfile'

function RootRedirect() {
  const { session } = useAuth()
  if (!session) return <Navigate to="/login" replace />
  if (session.role === 'admin') return <Navigate to="/admin" replace />
  if (session.role === 'staff') return <Navigate to="/staff" replace />
  if (session.role === 'trainee') return <Navigate to="/trainee" replace />
  return <Navigate to="/app" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/verify" element={<VerifyOtp />} />
      <Route path="/select-trainee" element={<SelectTrainee />} />

      <Route path="/app" element={<AppShell />}>
        <Route index element={<Home />} />
        <Route path="schedule" element={<Schedule />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="permissions" element={<Permissions />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="trips" element={<Trips />} />
        <Route path="trips/:tripId" element={<TripDetail />} />
        <Route path="news" element={<News />} />
        <Route path="news/:newsId" element={<NewsDetail />} />
        <Route path="honor-board" element={<HonorBoard />} />
        <Route path="messages" element={<Messages />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="profile" element={<Profile />} />
        <Route path="more" element={<More />} />
      </Route>

      <Route path="/trainee" element={<TraineeShell />}>
        <Route index element={<TraineeHome />} />
        <Route path="schedule" element={<Schedule />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="trips" element={<Trips />} />
        <Route path="trips/:tripId" element={<TripDetail />} />
        <Route path="news" element={<News />} />
        <Route path="news/:newsId" element={<NewsDetail />} />
        <Route path="honor-board" element={<HonorBoard />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="profile" element={<TraineeProfile />} />
      </Route>

      <Route path="/staff" element={<StaffShell />}>
        <Route index element={<StaffHome />} />
        <Route path="attendance" element={<StaffAttendance />} />
        <Route path="schedule" element={<StaffSchedule />} />
        <Route path="messages" element={<StaffMessages />} />
        <Route path="profile" element={<StaffProfile />} />
      </Route>

      <Route path="/admin" element={<AdminShell />}>
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="permissions" element={<AdminPermissions />} />
        <Route path="news" element={<AdminNews />} />
        <Route path="trips" element={<AdminTrips />} />
        <Route path="badges" element={<AdminBadges />} />
        <Route path="reports" element={<AdminReports />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
