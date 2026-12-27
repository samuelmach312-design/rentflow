import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import { Bell, CircleUserRound } from 'lucide-react'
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
import Preloader from './components/Preloader'
import AI from './pages/AI'
import BottomNav from './components/BottomNav'
import Profile from './pages/Profile'
import Notifications from './pages/Notifications'
import More from './pages/More'
import Footer from './components/Footer'
import Privacy from './pages/Privacy'
import Terms from './pages/Terms'
import Refund from './pages/Refund'
import Pricing from './pages/Pricing'
import Invoices from './pages/Invoices'
import Arrears from './pages/Arrears'

function TopBar() {
  return (
    <div style={{ width: '100%', background: '#0f172a', color: 'white', padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 90, boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 36, height: 36, background: '#4f46e5', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 800 }}>R</div>
        <div><div style={{ fontSize: 18, fontWeight: 800, lineHeight: 1 }}>RentFlow</div><div style={{ fontSize: 11, color: '#94a3b8' }}>Landlord Suite</div></div>
      </div>
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        <Link to="/notifications" style={{color:'#fff',background:'rgba(255,255,255,0.12)',width:40,height:40,borderRadius:12,display:'flex',alignItems:'center',justifyContent:'center',textDecoration:'none'}}><Bell size={20} /></Link>
        <Link to="/profile" style={{color:'#fff',background:'rgba(255,255,255,0.12)',width:40,height:40,borderRadius:12,display:'flex',alignItems:'center',justifyContent:'center',textDecoration:'none'}}><CircleUserRound size={21} /></Link>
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

  async function checkAccess(currentUser) {
    if (!currentUser) { setHasAccess(true); return }
    const { data: subs } = await supabase.from('subscriptions').select('*').eq('user_id', currentUser.id).eq('status', 'active').order('created_at', { ascending: false }).limit(1)
    if (subs && subs.length > 0) { setHasAccess(true); setDaysLeft(999); return }
    const signupDate = new Date(currentUser.created_at)
    const daysSince = Math.floor((new Date() - signupDate) / (1000 * 60 * 60 * 24))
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
      <Analytics />
      {!user ? (
        <div style={{ background: '#f8fafc', minHeight: '100vh' }}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Login />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/refund" element={<Refund />} />
            <Route path="/tenant" element={<TenantPortal />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
          <Footer />
        </div>
      ) : !hasAccess ? (
        <div style={{ minHeight: '100vh', background: '#f8fafc', padding: 20 }}>
          <div style={{ maxWidth: 600, margin: '40px auto', textAlign: 'center' }}>
            <h1>Free Trial Ended</h1>
            <p>Your 30-day free trial is over. Pay to continue.</p>
            <Pay />
            <button onClick={logout} style={{ marginTop: 20, padding: '10px 20px', background: '#ef4444', color: 'white', border: 0, borderRadius: 8 }}>Logout</button>
          </div>
          <Footer />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <TopBar />
          <div style={{ flex: 1, padding: 16, paddingBottom: 90, maxWidth: 1100, margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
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
              <Route path="/invoices" element={<Invoices />} />
              <Route path="/arrears" element={<Arrears />} />
              <Route path="/caretakers" element={<Caretakers />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/ai" element={<AI />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/more" element={<More />} />
              <Route path="/pay" element={<Pay />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/refund" element={<Refund />} />
              <Route path="/tenant" element={<TenantPortal />} />
              <Route path="/login" element={<Navigate to="/" />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </div>
          <div className="logged-in-footer" style={{paddingBottom:70}}><Footer /></div><BottomNav />
        </div>
      )}
    </BrowserRouter>
  )
}








