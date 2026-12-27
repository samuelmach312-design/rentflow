import { Link } from 'react-router-dom'
import { Building2, UserCog, BarChart3, Bot, User, CreditCard, CircleDollarSign, ShieldCheck, FileText, AlertTriangle, RotateCcw, ChevronRight, Menu } from 'lucide-react'

export default function More() {
  const links = [
    { to:'/properties', Icon:Building2, label:'Properties' },
    { to:'/invoices', Icon:FileText, label:'Invoices' },
    { to:'/arrears', Icon:AlertTriangle, label:'Arrears' },
    { to:'/caretakers', Icon:UserCog, label:'Caretakers' },
    { to:'/reports', Icon:BarChart3, label:'Reports' },
    { to:'/ai', Icon:Bot, label:'AI Assistant' },
    { to:'/profile', Icon:User, label:'Profile' },
    { to:'/pay', Icon:CreditCard, label:'Upgrade / Pay' },
  ]
  const legal = [
    { to:'/pricing', Icon:CircleDollarSign, label:'Pricing' },
    { to:'/privacy', Icon:ShieldCheck, label:'Privacy Policy' },
    { to:'/terms', Icon:FileText, label:'Terms of Service' },
    { to:'/refund', Icon:RotateCcw, label:'Refund Policy' },
  ]
  const render = (items) => (
    <div style={{display:'flex',flexDirection:'column',gap:10,marginTop:16}}>
      {items.map(({to,Icon,label}) => (
        <Link key={to} to={to} className="card" style={{display:'flex',gap:12,alignItems:'center',textDecoration:'none',color:'#1e293b'}}>
          <span style={{width:40,height:40,borderRadius:12,background:'#dcfce7',color:'#16a34a',display:'flex',alignItems:'center',justifyContent:'center'}}><Icon size={21} /></span>
          <b>{label}</b>
          <ChevronRight size={18} style={{marginLeft:'auto',color:'#94a3b8'}} />
        </Link>
      ))}
    </div>
  )
  return (
    <div>
      <h1 style={{display:'flex',alignItems:'center',gap:10}}><Menu /> More</h1>
      {render(links)}
      <h3 style={{marginTop:28,color:'#475569'}}>About RentFlow</h3>
      {render(legal)}
      <div className="card" style={{marginTop:16,textAlign:'center',color:'#64748b',fontSize:13}}>
        RentFlow - WhatsApp 0748440035 - Till 6880156
      </div>
    </div>
  )
}



