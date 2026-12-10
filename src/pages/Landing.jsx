import { Link } from 'react-router-dom'
export default function Landing() {
  return (
    <div style={{ maxWidth: 600, margin: '60px auto', textAlign: 'center', padding: 20 }}>
      <div style={{ width: 70, height: 70, background: '#4f46e5', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 800, color: 'white', margin: '0 auto 20px' }}>R</div>
      <h1 style={{ fontSize: 32, fontWeight: 800 }}>RentFlow</h1>
      <p style={{ color: '#64748b', margin: '12px 0 24px' }}>Manage plots, tenants, rent collection, receipts and WhatsApp reminders. 30-day free trial.</p>
      <Link to="/login" style={{ display: 'inline-block', padding: '14px 28px', background: '#4f46e5', color: 'white', borderRadius: 10, fontWeight: 700, textDecoration: 'none' }}>Login / Sign Up</Link>
      <div style={{ marginTop: 24 }}>
        <Link to="/tenant" style={{ color: '#4f46e5' }}>I am a Tenant - Check my rent</Link>
      </div>
      <p style={{ marginTop: 24, fontSize: 13, color: '#94a3b8' }}>Starter Ksh 999/mo • Growth Ksh 1,999/mo • Pro Ksh 3,999/mo</p>
    </div>
  )
}