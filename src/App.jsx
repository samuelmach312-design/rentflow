import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom'
import { supabase } from './supabaseClient'
import Dashboard from './pages/Dashboard'
import Properties from './pages/Properties'
import Tenants from './pages/Tenants'
import Payments from './pages/Payments'
import Login from './pages/Login'
import Landing from './pages/Landing'
import Pay from './pages/Pay'

function Sidebar({ user, onLogout }) {
  const loc = useLocation()
  const isActive = (p) => loc.pathname === p ? 'sidebar-link active' : 'sidebar-link'
  return (
    <div style={{ width: 260, background: '#0f172a', color: 'white', padding: 22, display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 30 }}>
        <div style={{ width: 40, height: 40, background: '#4f46e5', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 800 }}>R</div>
        <div><div style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-0.5px' }}>RentFlow</div><div style={{ fontSize: 11, color: '#94a3b8' }}>Landlord Suite</div></div>
      </div>
      <Link to="/" className={isActive('/')}>📊 Dashboard</Link>
      <Link to="/properties" className={isActive('/properties')}>🏢 Properties</Link>
      <Link to="/tenants" className={isActive('/tenants')}>👥 Tenants & Units</Link>
      <Link to="/payments" className={isActive('/payments')}>💳 Payments</Link>
      <Link to="/pay" className={isActive('/pay')}>💳 Upgrade / Pay</Link>
      <div style={{ marginTop: 'auto', background: '#1e293b', padding: 14, borderRadius: 12 }}>
        <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.email}</div>
        <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>Pro Plan • Active</div>
        <button onClick={onLogout} style={{ marginTop: 12, width: '100%', padding: '10px', background: '#ef4444', color: 'white', borderRadius: 8 }}>Logout</button>
      </div>
    </div>
  )
}

export default function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setUser(data.session?.user || null); setLoading(false) })
    const { data: listener } = supabase.auth.onAuthStateChange((_e, session) => setUser(session?.user || null))
    return () => listener.subscription.unsubscribe()
  }, [])
  if (loading) return <p style={{ padding: 30 }}>Loading...</p>
  async function logout() { await supabase.auth.signOut(); window.location.href = '/' }
  return (
    <BrowserRouter>
      {!user ? (
        <div style={{ background: '#f8fafc', minHeight: '100vh' }}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      ) : (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
          <Sidebar user={user} onLogout={logout} />
          <div style={{ flex: 1, padding: 32, maxWidth: 1100, margin: '0 auto', width: '100%' }}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/properties" element={<Properties />} />
              <Route path="/tenants" element={<Tenants />} />
              <Route path="/payments" element={<Payments />} />
              <Route path="/login" element={<Navigate to="/" />} />
              <Route path="/pay" element={<Pay />} />
            </Routes>
          </div>
        </div>
      )}
    </BrowserRouter>
  )
}
