import { Link, useLocation } from 'react-router-dom'
export default function BottomNav() {
  const loc = useLocation()
  const isActive = (p) => loc.pathname === p
  const item = (to, icon, label) => (
    <Link to={to} style={{ flex: 1, textAlign: 'center', textDecoration: 'none', color: isActive(to) ? '#4f46e5' : '#94a3b8', padding: '8px 0 6px' }}>
      <div style={{ fontSize: 22 }}>{icon}</div>
      <div style={{ fontSize: 11, fontWeight: isActive(to) ? 800 : 500 }}>{label}</div>
    </Link>
  )
  return (
    <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: 'white', display: 'flex', borderTop: '1px solid #e2e8f0', boxShadow: '0 -2px 20px rgba(0,0,0,0.08)', zIndex: 100, paddingBottom: 'env(safe-area-inset-bottom)' }}>
      {item('/', '🏠', 'Home')}
      {item('/tenants', '👥', 'Clients')}
      {item('/payments', '💳', 'Payments')}
      {item('/notifications', '🔔', 'Alerts')}
      {item('/more', '☰', 'More')}
    </div>
  )
}