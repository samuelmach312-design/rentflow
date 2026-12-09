import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import Properties from './pages/Properties'
import Tenants from './pages/Tenants'
import Payments from './pages/Payments'

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'sans-serif' }}>
        <div style={{ width: 220, background: '#111827', color: 'white', padding: 20 }}>
          <h2>RentFlow</h2>
          <Link to="/" style={{ display: 'block', color: 'white', margin: '15px 0' }}>Dashboard</Link>
          <Link to="/properties" style={{ display: 'block', color: 'white', margin: '15px 0' }}>Properties</Link>
          <Link to="/tenants" style={{ display: 'block', color: 'white', margin: '15px 0' }}>Tenants</Link>
          <Link to="/payments" style={{ display: 'block', color: 'white', margin: '15px 0' }}>Payments</Link>
        </div>
        <div style={{ flex: 1, padding: 30, background: '#f3f4f6' }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/properties" element={<Properties />} />
            <Route path="/tenants" element={<Tenants />} />
            <Route path="/payments" element={<Payments />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  )
}
