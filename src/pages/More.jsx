import { Link } from 'react-router-dom'
export default function More() {
  const links = [
    { to: '/properties', icon: '🏠', label: 'Properties' },
    { to: '/caretakers', icon: '🧹', label: 'Caretakers' },
    { to: '/reports', icon: '📊', label: 'Reports' },
    { to: '/ai', icon: '🤖', label: 'AI Assistant' },
    { to: '/profile', icon: '👤', label: 'Profile' },
    { to: '/pay', icon: '💳', label: 'Upgrade / Pay' },
  ]
  return (
    <div>
      <h1>☰ More</h1>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>
        {links.map(l => (
          <Link key={l.to} to={l.to} className="card" style={{ display: 'flex', gap: 12, alignItems: 'center', textDecoration: 'none', color: '#1e293b' }}>
            <span style={{ fontSize: 22 }}>{l.icon}</span><b>{l.label}</b><span style={{ marginLeft: 'auto', color: '#94a3b8' }}>›</span>
          </Link>
        ))}
      </div>
      <div className="card" style={{ marginTop: 16, textAlign: 'center', color: '#64748b', fontSize: 13 }}>
        RentFlow • WhatsApp 0748440035 • Till 6880156
      </div>
    </div>
  )
}