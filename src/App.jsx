import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom'
import { supabase } from './supabaseClient'
import Dashboard from './pages/Dashboard'
import Properties from './pages/Properties'
import Tenants from './pages/Tenants'
import Payments from './pages/Payments'
import Login from './pages/Login'
import Landing from './pages/Landing'
import Pay from './pages/Pay'
import Caretakers from './pages/Caretakers'
import Reports from './pages/Reports'
import TenantPortal from './pages/TenantPortal'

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
        <div style={{ background: '#f3f4f6', minHeight: '100vh', padding: 20 }}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="*" element={<Navigate to="/" />} />
            <Route path="/caretakers" element={<Caretakers />} />
            <Route path="/tenant" element={<TenantPortal />} />
          </Routes>
        </div>
      ) : (
        <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'sans-serif' }}>
          <div style={{ width: 220, background: '#111827', color: 'white', padding: 20 }}>
            <h2>RentFlow</h2>
            <p style={{ fontSize: 12, color: '#9ca3af' }}>{user.email}</p>
            <Link to="/" style={{ display: 'block', color: 'white', margin: '15px 0' }}>Dashboard</Link>
            <Link to="/properties" style={{ display: 'block', color: 'white', margin: '15px 0' }}>Properties</Link>
            <Link to="/tenants" style={{ display: 'block', color: 'white', margin: '15px 0' }}>Tenants</Link>
            <Link to="/payments" style={{ display: 'block', color: 'white', margin: '15px 0' }}>Payments</Link>
            <Link to="/pay" style={{ display: 'block', color: 'white', margin: '15px 0' }}>💳 Upgrade / Pay</Link>
            <Link to="/caretakers" className={isActive('/caretakers')}>👷 Caretakers</Link>
            <Link to="/reports" className={isActive('/reports')}>📄 Reports</Link>
            <button onClick={logout} style={{ marginTop: 30, background: '#ef4444', color: 'white', border: 'none', padding: '10px 15px', borderRadius: 5, cursor: 'pointer' }}>Logout</button>
          </div>
          <div style={{ flex: 1, padding: 30, background: '#f3f4f6' }}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/properties" element={<Properties />} />
              <Route path="/tenants" element={<Tenants />} />
              <Route path="/payments" element={<Payments />} />
              <Route path="/login" element={<Navigate to="/" />} />
              <Route path="/pay" element={<Pay />} />
              <Route path="/reports" element={<Reports />} />
            </Routes>
          </div>
        </div>
      )}
    </BrowserRouter>
  )
}
