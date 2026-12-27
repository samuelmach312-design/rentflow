import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { Building2, UserCog, BarChart3, Bot, User, CreditCard, CircleDollarSign, ShieldCheck, FileText, AlertTriangle, RotateCcw, ChevronRight, Menu, MessageCircle, Download, LogOut, Share2 } from 'lucide-react'

export default function More() {
  const [installEvent, setInstallEvent] = useState(null)

  useEffect(() => {
    const handler = (e) => { e.preventDefault(); setInstallEvent(e) }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  async function installApp() {
    if (installEvent) {
      installEvent.prompt()
      await installEvent.userChoice
      setInstallEvent(null)
    } else {
      alert('RentFlow is already installed, or use browser menu > Add to Home Screen')
    }
  }

  async function shareApp() {
    const data = { title:'RentFlow', text:'RentFlow - rental management for Kenyan landlords. Auto-invoices and WhatsApp reminders.', url:'https://rentflow-two-ruddy.vercel.app/' }
    if (navigator.share) await navigator.share(data)
    else { await navigator.clipboard.writeText(data.url); alert('RentFlow link copied') }
  }

  async function logout() {
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  const manage = [
    { to:'/properties', Icon:Building2, label:'Properties', desc:'Plots and buildings' },
    { to:'/invoices', Icon:FileText, label:'Invoices', desc:'Auto-generated rent bills' },
    { to:'/arrears', Icon:AlertTriangle, label:'Arrears', desc:'Unpaid rent and days late' },
    { to:'/caretakers', Icon:UserCog, label:'Caretakers', desc:'People helping you manage' },
  ]

  const business = [
    { to:'/reports', Icon:BarChart3, label:'Reports', desc:'Collections and performance' },
    { to:'/ai', Icon:Bot, label:'AI Assistant', desc:'Ask in English, Swahili or Sheng' },
    { to:'/pricing', Icon:CircleDollarSign, label:'Pricing / Upgrade', desc:'Free, Growth and Pro plans' },
    { to:'/pay', Icon:CreditCard, label:'Upgrade / Pay', desc:'Pay with M-Pesa Till 6880156' },
  ]

  const legal = [
    { to:'/profile', Icon:User, label:'Profile', desc:'Business details and security' },
    { to:'/privacy', Icon:ShieldCheck, label:'Privacy Policy', desc:'How your data is handled' },
    { to:'/terms', Icon:FileText, label:'Terms of Service', desc:'Rules for using RentFlow' },
    { to:'/refund', Icon:RotateCcw, label:'Refund Policy', desc:'Subscription refunds' },
  ]

  const card = {display:'flex',gap:13,alignItems:'center',textDecoration:'none',color:'#1e293b',background:'#fff',borderRadius:20,padding:16,boxShadow:'0 10px 30px rgba(15,23,42,0.07)',width:'100%',border:0,cursor:'pointer',textAlign:'left',boxSizing:'border-box'}
  const iconBox = {width:44,height:44,borderRadius:14,background:'#dcfce7',color:'#16a34a',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}

  const render = (title, items) => (
    <>
      <h3 style={{margin:'26px 0 0',color:'#475569'}}>{title}</h3>
      <div style={{display:'flex',flexDirection:'column',gap:10,marginTop:12}}>
        {items.map(({to,Icon,label,desc}) => (
          <Link key={to+label} to={to} style={card}>
            <span style={iconBox}><Icon size={21} /></span>
            <span>
              <b style={{display:'block'}}>{label}</b>
              <span style={{color:'#64748b',fontSize:13}}>{desc}</span>
            </span>
            <ChevronRight size={18} style={{marginLeft:'auto',color:'#94a3b8'}} />
          </Link>
        ))}
      </div>
    </>
  )

  return (
    <div>
      <section style={{borderRadius:28,overflow:'hidden',color:'#fff',padding:'26px 22px',backgroundImage:'linear-gradient(135deg, rgba(2,44,34,0.94), rgba(15,23,42,0.70)), url(https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1600&q=80)',backgroundSize:'cover',backgroundPosition:'center',boxShadow:'0 20px 45px rgba(15,23,42,0.25)'}}>
        <p style={{display:'flex',gap:8,alignItems:'center',color:'#86efac',fontWeight:900,margin:0}}><Menu size={18}/> MORE</p>
        <h1 style={{fontSize:32,margin:'10px 0 6px'}}>Landlord Suite</h1>
        <p style={{color:'#d1fae5',margin:0}}>Manage properties, invoices, arrears and your account.</p>
      </section>

      {render('Manage', manage)}
      {render('Business', business)}

      <h3 style={{margin:'26px 0 0',color:'#475569'}}>Support</h3>
      <div style={{display:'flex',flexDirection:'column',gap:10,marginTop:12}}>
        <a href="https://wa.me/254748440035?text=Hi%20RentFlow%2C%20I%20need%20help" target="_blank" rel="noreferrer" style={card}>
          <span style={iconBox}><MessageCircle size={21}/></span>
          <span><b style={{display:'block'}}>Help & Support</b><span style={{color:'#64748b',fontSize:13}}>WhatsApp 0748 440 035 - Mon-Sat 8am-8pm</span></span>
          <ChevronRight size={18} style={{marginLeft:'auto',color:'#94a3b8'}} />
        </a>
        <button onClick={installApp} style={card}>
          <span style={iconBox}><Download size={21}/></span>
          <span><b style={{display:'block'}}>Install App</b><span style={{color:'#64748b',fontSize:13}}>Add RentFlow to home screen</span></span>
          <ChevronRight size={18} style={{marginLeft:'auto',color:'#94a3b8'}} />
        </button>
        <button onClick={shareApp} style={card}>
          <span style={iconBox}><Share2 size={21}/></span>
          <span><b style={{display:'block'}}>Share RentFlow</b><span style={{color:'#64748b',fontSize:13}}>Invite another landlord</span></span>
          <ChevronRight size={18} style={{marginLeft:'auto',color:'#94a3b8'}} />
        </button>
      </div>

      {render('Account & Legal', legal)}

      <button onClick={logout} style={{marginTop:18,width:'100%',padding:15,background:'#fef2f2',color:'#dc2626',border:'1px solid #fecaca',borderRadius:16,fontWeight:900,cursor:'pointer',display:'flex',justifyContent:'center',gap:8}}>
        <LogOut size={18}/> Logout
      </button>

      <p style={{textAlign:'center',color:'#94a3b8',fontSize:13,marginTop:16}}>RentFlow v1.0 - Kenya</p>
    </div>
  )
}
