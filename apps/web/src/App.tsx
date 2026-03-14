import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useStore } from './store/auth'
import Login from './pages/auth/Login'
import SsoCallback from './pages/auth/SsoCallback'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Campuses from './pages/campus/Campuses'
import Buildings from './pages/building/Buildings'
import Floors from './pages/floor/Floors'
import Rooms from './pages/room/Rooms'
import StaffHousing from './pages/staff-housing/StaffHousing'
import Dormitory from './pages/dormitory/Dormitory'
import Offices from './pages/office/Offices'
import Commercial from './pages/commercial/Commercial'
import Applications from './pages/application/Applications'
import Contracts from './pages/contract/Contracts'
import Repairs from './pages/repair/Repairs'
import Reports from './pages/report/Reports'
import Visualization from './pages/visualization/Visualization'

function App() {
  const { isAuthenticated } = useStore()

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/" replace /> : <Login />}
        />
        <Route
          path="/auth/sso/callback"
          element={<SsoCallback />}
        />
        <Route
          path="/"
          element={isAuthenticated ? <Layout /> : <Navigate to="/login" replace />}
        >
          <Route index element={<Dashboard />} />
          <Route path="campuses" element={<Campuses />} />
          <Route path="buildings" element={<Buildings />} />
          <Route path="floors" element={<Floors />} />
          <Route path="rooms" element={<Rooms />} />
          <Route path="staff-housing" element={<StaffHousing />} />
          <Route path="dormitory" element={<Dormitory />} />
          <Route path="offices" element={<Offices />} />
          <Route path="commercial" element={<Commercial />} />
          <Route path="applications" element={<Applications />} />
          <Route path="contracts" element={<Contracts />} />
          <Route path="repairs" element={<Repairs />} />
          <Route path="reports" element={<Reports />} />
          <Route path="visualization" element={<Visualization />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
