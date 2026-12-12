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
import Caretakers from './pages/Caretakers'
import Reports from './pages/Reports'
import TenantPortal from './pages/TenantPortal'
import InstallButton from './pages/InstallButton'
import Preloader from './components/Preloader'
import AI from './pages/AI'
import BottomNav from './components/BottomNav'
import Profile from './pages/Profile'
import Notifications from './pages/Notifications'
import More from './pages/More'

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return isMobile
}

function Sidebar({ user, onLogout }) {
  const loc = useLocation()
  const isMobile = useIsMobile()
  const isActive = (p) => loc.pathname === p ? 'sidebar-link active' : 'sidebar-link'
  if (isMobile) {
    return (
      <div style={{ width: '100%', background: '#0f172a', color: 'white', padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, background: '#4f46e5', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 800 }}>R</div>
          <div><div style={{ fontSize: 18, fontWeight: 800 }}>RentFlow</div><div style={{ fontSize: 11, color: '#94a3b8' }}>Landlord Suite</div></div>
        </div>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <Link to="/notifications" style={{ fontSize: 22, textDecoration: 'none' }}>🔔</Link>
          <Link to="/profile" style={{ fontSize: 22, textDecoration: 'none' }}>👤</Link>
        </div>
      </div>
    )
  }
  return (
    <div style={{ width: 260, background: '#0f172a', color: 'white', padding: 22, display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh', flexShrink: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 30 }}>
        <div style={{ width: 40, height: 40, background: '#4f46e5', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 800 }}>R</div>
        <div><div style={{ fontSize: 20, fontWeight: 800 }}>RentFlow</div><div style={{ fontSize: 11, color: '#94a3b8' }}>Landlord Suite</div></div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <Link to="/" className={isActive('/')}>Dashboard</Link>
        <Link to="/properties" className={isActive('/properties')}>Properties</Link>
        <Link to="/tenants" className={isActive('/tenants')}>Tenants & Units</Link>
        <Link to="/payments" className={isActive('/payments')}>Payments</Link>
        <Link to="/caretakers" className={isActive('/caretakers')}>Caretakers</Link>
        <Link to="/reports" className={isActive('/reports')}>Reports</Link>
        <Link to="/ai" className={isActive('/ai')}>🤖 AI Assistant</Link>
        <Link to="/profile" className={isActive('/profile')}>👤 Profile</Link>
        <Link to="/notifications" className={isActive('/notifications')}>🔔 Notifications</Link>
        <Link to="/pay" className={isActive('/pay')}>Upgrade / Pay</Link>
      </div>
      <InstallButton />
      <div style={{ marginTop: 'auto', background: '#1e293b', padding: 14, borderRadius: 12 }}>
        <div style={{ fontSize: 13, fontWeight: 600 }}>{user.email}</div>
        <button onClick={onLogout} style={{ marginTop: 12, width: '100%', padding: '10px', background: '#ef4444', color: 'white', borderRadius: 8 }}>Logout</button>
      </div>
    </div>
  )
}

export default function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showSplash, setShowSplash] = useState(true)
  const [hasAccess, setHasAccess] = useState(true)
  const [daysLeft, setDaysLeft] = useState(30)
  const isMobile = useIsMobile()

  async function checkAccess(currentUser) {
    if (!currentUser) { setHasAccess(true); return }
    const { data: subs } = await supabase.from('subscriptions').select('*').eq('user_id', currentUser.id).eq('status', 'active').order('created_at', { ascending: false }).limit(1)
    if (subs && subs.length > 0) { setHasAccess(true); setDaysLeft(999); return }
    const signupDate = new Date(currentUser.created_at)
    const now = new Date()
    const daysSince = Math.floor((now - signupDate) / (1000 * 60 * 60 * 24))
    const left = 30 - daysSince
    setDaysLeft(left)
    setHasAccess(left > 0)
  }

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      const u = data.session?.user || null
      setUser(u)
      if (u) await checkAccess(u)
      setLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange(async (_e, session) => {
      const u = session?.user || null
      setUser(u)
      if (u) await checkAccess(u)
    })
    const timer = setTimeout(() => setShowSplash(false), 1800)
    return () => { listener.subscription.unsubscribe(); clearTimeout(timer) }
  }, [])

  if (loading || showSplash) return <Preloader />
  async function logout() { await supabase.auth.signOut(); window.location.href = '/' }

  return (
    <BrowserRouter>
      {!user ? (
        <div style={{ background: '#f8fafc', minHeight: '100vh' }}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/tenant" element={<TenantPortal />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      ) : !hasAccess ? (
        <div style={{ minHeight: '100vh', background: '#f8fafc', padding: 20 }}>
          <div style={{ maxWidth: 600, margin: '40px auto', textAlign: 'center' }}>
            <h1>Free Trial Ended</h1>
            <p style={{ margin: '12px 0' }}>Your 30-day free trial is over. Pay to continue.</p>
            <Pay />
            <button onClick={logout} style={{ marginTop: 20, padding: '10px 20px', background: '#ef4444', color: 'white', borderRadius: 8 }}>Logout</button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', minHeight: '100vh' }}>
          <Sidebar user={user} onLogout={logout} />
          <div style={{ flex: 1, padding: isMobile ? 16 : 32, paddingBottom: 90, maxWidth: 1100, margin: '0 auto', width: '100%' }}>
            {daysLeft <= 7 && daysLeft !== 999 && (
              <div style={{ background: '#fef3c7', padding: 14, borderRadius: 10, marginBottom: 20 }}>
                Trial ends in {daysLeft} days - <Link to="/pay">Pay now to keep access</Link>
              </div>
            )}
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/properties" element={<Properties />} />
              <Route path="/tenants" element={<Tenants />} />
              <Route path="/payments" element={<Payments />} />
              <Route path="/caretakers" element={<Caretakers />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/ai" element={<AI />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/more" element={<More />} />
              <Route path="/pay" element={<Pay />} />
              <Route path="/tenant" element={<TenantPortal />} />
              <Route path="/login" element={<Navigate to="/" />} />
            </Routes>
          </div>
          <BottomNav />
        </div>
      )}
    </BrowserRouter>
  )
}