import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthProvider'
import { ToastProvider } from './context/ToastProvider'
import PublicSite from './pages/PublicSite'
import AdminLogin from './pages/admin/AdminLogin'
import AdminLayout from './pages/admin/AdminLayout'
import RequireAdmin from './components/admin/RequireAdmin'
import OverviewPage from './pages/admin/OverviewPage'
import AppointmentsPage from './pages/admin/AppointmentsPage'
import ServicesPage from './pages/admin/ServicesPage'
import BusinessHoursPage from './pages/admin/BusinessHoursPage'
import BlockedDatesPage from './pages/admin/BlockedDatesPage'
import TrainerSettingsPage from './pages/admin/TrainerSettingsPage'
import ConfigBanner from './components/shared/ConfigBanner'
import SetupScreen from './components/shared/SetupScreen'
import { isSupabaseConfigured } from './lib/supabase'

export default function App() {
  // A production build without Supabase settings shows only the setup screen.
  if (import.meta.env.PROD && !isSupabaseConfigured) return <SetupScreen />

  return (
    <AuthProvider>
      <ToastProvider>
        <ConfigBanner />
        <Routes>
          <Route path="/" element={<PublicSite />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AdminLayout />
              </RequireAdmin>
            }
          >
            <Route index element={<Navigate to="/admin/overview" replace />} />
            <Route path="overview" element={<OverviewPage />} />
            <Route path="appointments" element={<AppointmentsPage />} />
            <Route path="services" element={<ServicesPage />} />
            <Route path="hours" element={<BusinessHoursPage />} />
            <Route path="blocked-dates" element={<BlockedDatesPage />} />
            <Route path="settings" element={<TrainerSettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ToastProvider>
    </AuthProvider>
  )
}
