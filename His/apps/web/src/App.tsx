import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useStore } from './store/auth'
import Login from './pages/auth/Login'
import SsoCallback from './pages/auth/SsoCallback'
import SsoBind from './pages/auth/SsoBind'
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
import AssetList from './pages/assets/AssetList'
import GlobalSearch from './components/GlobalSearch'

function App() {
  const { isAuthenticated } = useStore()

  // 处理根路径的 SSO hash 回调（仅在 login 和根路径时触发）
  useEffect(() => {
    const hash = window.location.hash
    const pathname = window.location.pathname
    // 如果已经在 callback 或 bind 页面，不触发重定向
    if (pathname === '/auth/sso/callback' || pathname === '/auth/sso/bind') {
      return
    }
    if (hash && hash.includes('access_token')) {
      console.log('App: 检测到 SSO hash，重定向到 callback 页面')
      window.location.href = '/auth/sso/callback' + hash
    }
  }, [])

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
          path="/auth/sso/bind"
          element={<SsoBind />}
        />
        <Route
          path="/"
          element={isAuthenticated ? <Layout /> : <Login />}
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
          <Route path="assets" element={<AssetList />} />
          <Route path="search" element={<GlobalSearch />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
