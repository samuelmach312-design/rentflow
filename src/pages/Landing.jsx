import { Link } from 'react-router-dom'
export default function Landing() {
  return (
    <div style={{ maxWidth: 700, margin: '60px auto', textAlign: 'center', fontFamily: 'sans-serif' }}>
      <h1 style={{ fontSize: 48 }}>Know Who Hasn't Paid Rent in 5 Seconds</h1>
      <p style={{ fontSize: 20, color: '#555' }}>RentFlow tracks your houses, tenants, M-Pesa payments and arrears automatically. No more notebook.</p>
      <div style={{ display: 'flex', gap: 15, justifyContent: 'center', marginTop: 30 }}>
        <Link to="/login"><button style={{ padding: '15px 30px', background: '#111827', color: 'white', border: 'none', borderRadius: 8, fontSize: 18 }}>Start Free - Login / Sign Up</button></Link>
        <a href="https://wa.me/254748440035?text=Hi, I want to try RentFlow for my rentals" target="_blank"><button style={{ padding: '15px 30px', background: '#25D366', color: 'white', border: 'none', borderRadius: 8, fontSize: 18 }}>WhatsApp Us</button></a>
      </div>
      <div style={{ display: 'flex', gap: 20, marginTop: 50, textAlign: 'left' }}>
        <div style={{ background: 'white', padding: 20, borderRadius: 10, flex: 1 }}><h3>📊 Dashboard</h3><p>See Expected vs Collected vs Unpaid in one screen</p></div>
        <div style={{ background: 'white', padding: 20, borderRadius: 10, flex: 1 }}><h3>💬 WhatsApp Reminders</h3><p>One click to remind all unpaid tenants</p></div>
        <div style={{ background: 'white', padding: 20, borderRadius: 10, flex: 1 }}><h3>🧾 M-Pesa Records</h3><p>Save every payment with M-Pesa code</p></div>
      </div>
      <p style={{ marginTop: 30, color: '#888' }}>Pricing: Ksh 999/month up to 10 units • Ksh 1,999/month up to 30 units • 1 Month Free Trial</p>
    </div>
  )
}
