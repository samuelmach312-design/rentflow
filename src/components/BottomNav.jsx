import { NavLink } from 'react-router-dom'
import { Home, Users, Wallet, CircleDollarSign, Menu } from 'lucide-react'

export default function BottomNav() {
  const items = [
    { to: '/', Icon: Home, label: 'Home', end: true },
    { to: '/tenants', Icon: Users, label: 'Clients' },
    { to: '/payments', Icon: Wallet, label: 'Payments' },
    { to: '/pricing', Icon: CircleDollarSign, label: 'Pricing' },
    { to: '/more', Icon: Menu, label: 'More' },
  ]
  return (
    <nav style={{position:'fixed',left:12,right:12,bottom:12,zIndex:100,background:'rgba(15,23,42,0.97)',borderRadius:24,padding:'8px 6px',display:'flex',justifyContent:'space-around',boxShadow:'0 12px 32px rgba(0,0,0,0.28)'}}>
      {items.map(({to,Icon,label,end}) => (
        <NavLink key={to} to={to} end={end} style={({isActive})=>({textDecoration:'none',color:isActive?'#fff':'#94a3b8',background:isActive?'linear-gradient(135deg,#16a34a,#22c55e)':'transparent',borderRadius:18,padding:'7px 10px',display:'flex',flexDirection:'column',alignItems:'center',gap:3,minWidth:56})}>
          <Icon size={22} strokeWidth={2.2} />
          <span style={{fontSize:11,fontWeight:700}}>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
