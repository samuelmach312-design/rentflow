import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { User, Mail, CalendarDays, MessageCircle, CreditCard, Building2, DoorOpen, Users, Wallet, LogOut, Save, BadgeCheck, MapPin, Crown, FileCheck2, Lock, Download, ShieldCheck, Clock } from 'lucide-react'

export default function Profile() {
  const [user, setUser] = useState(null)
  const [stats, setStats] = useState({ properties:0, units:0, tenants:0, collected:0 })
  const [form, setForm] = useState({ full_name:'', business_name:'', phone:'', till:'', location:'' })
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [password, setPassword] = useState('')
  const [plan, setPlan] = useState('Free Trial')
  const [daysLeft, setDaysLeft] = useState(30)

  useEffect(() => { load() }, [])

  async function load() {
    const { data:{ user } } = await supabase.auth.getUser()
    setUser(user)
    if (!user) return
    const m = user.user_metadata || {}
    setForm({ full_name:m.full_name||'', business_name:m.business_name||'RentFlow', phone:m.phone||'0748440035', till:m.till||'6880156', location:m.location||'' })
    setEditing(!m.full_name)

    const month = new Date().toISOString().slice(0,7)
    const [p,u,t,pay,sub] = await Promise.all([
      supabase.from('properties').select('id').eq('user_id',user.id),
      supabase.from('units').select('id').eq('user_id',user.id),
      supabase.from('tenants').select('id').eq('user_id',user.id),
      supabase.from('payments').select('amount').eq('user_id',user.id).eq('month',month),
      supabase.from('subscriptions').select('*').eq('user_id',user.id).eq('status','active').order('created_at',{ascending:false}).limit(1)
    ])
    setStats({ properties:p.data?.length||0, units:u.data?.length||0, tenants:t.data?.length||0, collected:(pay.data||[]).reduce((s,x)=>s+(x.amount||0),0) })

    if (sub.data?.length) { setPlan(sub.data[0].plan || 'Paid Plan'); setDaysLeft(999) }
    else {
      const days = Math.floor((new Date() - new Date(user.created_at)) / 86400000)
      setDaysLeft(Math.max(0, 30 - days))
    }
  }

  async function save(e) {
    e.preventDefault(); setSaving(true); setMessage('')
    const { data, error } = await supabase.auth.updateUser({ data: form })
    setSaving(false)
    if (error) setMessage(error.message)
    else { setUser(data.user); setMessage('Profile saved successfully'); setEditing(false) }
  }

  async function changePassword(e) {
    e.preventDefault()
    if (password.length < 6) { alert('Password must be at least 6 characters'); return }
    const { error } = await supabase.auth.updateUser({ password })
    if (error) alert(error.message)
    else { alert('Password changed successfully'); setPassword('') }
  }

  async function exportData() {
    const { data:{ user } } = await supabase.auth.getUser()
    const { data: tenants } = await supabase.from('tenants').select('full_name,phone,created_at').eq('user_id',user.id)
    const { data: payments } = await supabase.from('payments').select('amount,month,mpesa_code,created_at').eq('user_id',user.id)
    const rows = [['Type','Name/Phone','Amount','Month','Code','Date']]
    ;(tenants||[]).forEach(t=>rows.push(['Tenant',`${t.full_name} ${t.phone}`,'','','',t.created_at]))
    ;(payments||[]).forEach(p=>rows.push(['Payment','',p.amount,p.month,p.mpesa_code||'',p.created_at]))
    const csv = rows.map(r=>r.map(x=>`"${String(x??'').replaceAll('"','""')}"`).join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv],{type:'text/csv'}))
    a.download = 'rentflow-my-data.csv'
    a.click()
  }

  async function logout() { await supabase.auth.signOut(); window.location.href='/' }

  const name = form.full_name || form.business_name || user?.email || 'Landlord'
  const nextInvoice = new Date(); nextInvoice.setMonth(nextInvoice.getMonth()+1,1)
  const input = {width:'100%',padding:'13px 14px',borderRadius:14,border:'1px solid #e2e8f0',background:'#f8fafc',fontSize:15,outline:'none',boxSizing:'border-box',marginTop:6}
  const card = {background:'#fff',borderRadius:22,padding:20,marginTop:16,boxShadow:'0 10px 30px rgba(15,23,42,0.07)'}
  const iconBox = {width:40,height:40,borderRadius:12,background:'#dcfce7',color:'#16a34a',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}
  const row = {display:'flex',gap:12,alignItems:'center',padding:'11px 0',borderBottom:'1px solid #f1f5f9'}

  const statCards = [
    {Icon:Building2,label:'Properties',value:stats.properties},
    {Icon:DoorOpen,label:'Units',value:stats.units},
    {Icon:Users,label:'Tenants',value:stats.tenants},
    {Icon:Wallet,label:'Collected',value:'Ksh '+stats.collected.toLocaleString()},
  ]

  return (
    <div>
      <section style={{borderRadius:28,overflow:'hidden',color:'#fff',padding:'30px 22px',textAlign:'center',backgroundImage:'linear-gradient(135deg, rgba(2,44,34,0.94), rgba(15,23,42,0.72)), url(https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1600&q=80)',backgroundSize:'cover',backgroundPosition:'center',boxShadow:'0 20px 45px rgba(15,23,42,0.25)'}}>
        <div style={{width:86,height:86,background:'linear-gradient(135deg,#16a34a,#22c55e)',border:'4px solid rgba(255,255,255,0.35)',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:36,margin:'0 auto 14px',fontWeight:900}}>{name.slice(0,1).toUpperCase()}</div>
        <h1 style={{margin:0,fontSize:28,display:'flex',justifyContent:'center',gap:8,alignItems:'center'}}>{name} <BadgeCheck size={22} color="#86efac"/></h1>
        <p style={{color:'#d1fae5',margin:'7px 0 0'}}>{form.business_name} - Landlord Account</p>
        {form.location && <p style={{color:'#bbf7d0',margin:'6px 0 0',display:'flex',justifyContent:'center',gap:5,alignItems:'center'}}><MapPin size={15}/> {form.location}</p>}
        <p style={{color:'#bbf7d0',margin:'4px 0 0',fontSize:14}}>{user?.email}</p>
      </section>

      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(130px,1fr))',gap:12,marginTop:16}}>
        {statCards.map(({Icon,label,value})=>(
          <div key={label} style={{background:'#fff',borderRadius:20,padding:16,boxShadow:'0 10px 30px rgba(15,23,42,0.07)'}}>
            <span style={iconBox}><Icon size={20}/></span>
            <h3 style={{margin:'12px 0 2px'}}>{value}</h3>
            <p style={{color:'#64748b',margin:0,fontSize:13}}>{label}</p>
          </div>
        ))}
      </div>

      <div style={{...card,background:'linear-gradient(135deg,#052e22,#0f172a)',color:'#fff'}}>
        <h3 style={{marginTop:0,display:'flex',gap:9,alignItems:'center'}}><Crown color="#facc15"/> {plan}</h3>
        <p style={{color:'#d1fae5'}}>{daysLeft===999 ? 'Active subscription' : `${daysLeft} days left in free trial`}</p>
        <p style={{display:'flex',gap:8,alignItems:'center',color:'#bbf7d0'}}><FileCheck2 size={18}/> Auto-invoices: <b>ON</b> - Next {nextInvoice.toLocaleDateString()}</p>
        <p style={{display:'flex',gap:8,alignItems:'center',color:'#bbf7d0'}}><Clock size={18}/> Support: Mon-Sat, 8am-8pm</p>
        <a href="/pricing" style={{textDecoration:'none'}}><button style={{width:'100%',padding:13,border:0,borderRadius:14,background:'#22c55e',color:'#fff',fontWeight:900,cursor:'pointer'}}>View Plans / Upgrade</button></a>
      </div>

      {!editing ? (
        <div style={card}>
          <h3 style={{marginTop:0,display:'flex',gap:9,alignItems:'center'}}><BadgeCheck size={20} color="#16a34a"/> Business Profile Saved</h3>
          <p><b>{form.full_name}</b> - {form.business_name}</p>
          <p style={{color:'#64748b'}}>WhatsApp {form.phone} - Till {form.till}{form.location ? ' - ' + form.location : ''}</p>
          {message && <p style={{color:'#16a34a',fontWeight:700}}>{message}</p>}
          <button onClick={()=>setEditing(true)} style={{marginTop:10,width:'100%',padding:14,background:'#0f172a',color:'#fff',border:0,borderRadius:14,fontWeight:900,cursor:'pointer'}}>Edit Profile</button>
        </div>
      ) : (
        <form onSubmit={save} style={card}>
          <h3 style={{marginTop:0,display:'flex',gap:9,alignItems:'center'}}><User size={20} color="#16a34a"/> Business Profile</h3>
          <label>Full Name<input style={input} value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})} required /></label><div style={{height:12}}/>
          <label>Business Name<input style={input} value={form.business_name} onChange={e=>setForm({...form,business_name:e.target.value})} /></label><div style={{height:12}}/>
          <label>Location / Town<input style={input} value={form.location} onChange={e=>setForm({...form,location:e.target.value})} placeholder="e.g. Kangema, Muranga" /></label><div style={{height:12}}/>
          <label>WhatsApp Phone<input style={input} value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} /></label><div style={{height:12}}/>
          <label>M-Pesa Till<input style={input} value={form.till} onChange={e=>setForm({...form,till:e.target.value})} /></label>
          {message && <p style={{color:'#dc2626',fontWeight:700}}>{message}</p>}
          <button disabled={saving} style={{marginTop:16,width:'100%',padding:14,background:'linear-gradient(135deg,#16a34a,#22c55e)',color:'#fff',border:0,borderRadius:14,fontWeight:900,cursor:'pointer',display:'flex',justifyContent:'center',gap:8}}><Save size={18}/> {saving?'Saving...':'Save Profile'}</button>
        </form>
      )}

      <div style={card}>
        <h3 style={{marginTop:0,display:'flex',gap:9,alignItems:'center'}}><ShieldCheck size={20} color="#16a34a"/> Account & Security</h3>
        <div style={row}><span style={iconBox}><Mail size={19}/></span><div><b>Email Verified</b><div style={{color:'#64748b',fontSize:14}}>{user?.email}</div></div></div>
        <div style={row}><span style={iconBox}><CalendarDays size={19}/></span><div><b>Joined</b><div style={{color:'#64748b',fontSize:14}}>{user?.created_at?.slice(0,10)}</div></div></div>
        <div style={{...row,borderBottom:0}}><span style={iconBox}><MessageCircle size={19}/></span><div><b>Support WhatsApp</b><div style={{color:'#64748b',fontSize:14}}>{form.phone}</div></div></div>
        <form onSubmit={changePassword} style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:14}}>
          <input style={{...input,flex:'1 1 200px',marginTop:0}} type="password" placeholder="New password" value={password} onChange={e=>setPassword(e.target.value)} />
          <button style={{padding:'13px 16px',background:'#0f172a',color:'#fff',border:0,borderRadius:14,fontWeight:900,cursor:'pointer',display:'flex',gap:8,alignItems:'center'}}><Lock size={17}/> Change Password</button>
        </form>
        <button onClick={exportData} style={{marginTop:12,width:'100%',padding:14,background:'#f0fdf4',color:'#166534',border:'1px solid #bbf7d0',borderRadius:14,fontWeight:900,cursor:'pointer',display:'flex',justifyContent:'center',gap:8}}><Download size={18}/> Export My Data (CSV)</button>
      </div>

      <button onClick={logout} style={{marginTop:16,width:'100%',padding:15,background:'#fef2f2',color:'#dc2626',border:'1px solid #fecaca',borderRadius:16,fontWeight:900,cursor:'pointer',display:'flex',justifyContent:'center',gap:8}}><LogOut size={18}/> Logout</button>
    </div>
  )
}
