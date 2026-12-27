import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { Wallet, TrendingUp, AlertCircle, MessageCircle, CheckCircle2, Building2, FileText, Plus, Users } from 'lucide-react'

export default function Dashboard() {
  const [invoices, setInvoices] = useState([])
  const [arrears, setArrears] = useState([])
  const [payments, setPayments] = useState([])
  const currentMonth = new Date().toISOString().slice(0,7)

  useEffect(() => { load() }, [])

  async function load() {
    const { data:{ user } } = await supabase.auth.getUser()
    if (!user) return
    const [i,a,p] = await Promise.all([
      supabase.from('invoices').select('*, tenants(full_name, phone), units(unit_name)').eq('user_id',user.id).eq('month',currentMonth),
      supabase.from('invoices').select('amount').eq('user_id',user.id).neq('status','paid'),
      supabase.from('payments').select('*').eq('user_id',user.id).eq('month',currentMonth),
    ])
    setInvoices(i.data || [])
    setArrears(a.data || [])
    setPayments(p.data || [])
  }

  const totalExpected = invoices.reduce((s,i)=>s+(i.amount||0),0)
  const totalCollected = payments.reduce((s,p)=>s+(p.amount||0),0)
  const unpaid = invoices.filter(i=>i.status!=='paid')
  const arrearsTotal = arrears.reduce((s,i)=>s+(i.amount||0),0)
  const percent = totalExpected ? Math.min(100, Math.round(totalCollected/totalExpected*100)) : 0

  function waLink(inv) {
    let phone = (inv.tenants?.phone || '').replace(/\D/g,'')
    if (phone.startsWith('0')) phone = '254' + phone.slice(1)
    const msg = `Hi ${inv.tenants?.full_name || ''}, rent ya ${inv.units?.unit_name || 'unit'} ni Ksh ${inv.amount.toLocaleString()}, due ${inv.due_date || ''}. Tafadhali lipa kwa wakati. Asante.`
    return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`
  }

  const card = {background:'rgba(255,255,255,0.14)',backdropFilter:'blur(14px)',border:'1px solid rgba(255,255,255,0.25)',borderRadius:20,padding:18,flex:'1 1 140px',color:'#fff'}
  const label = {display:'flex',alignItems:'center',gap:8,color:'#bbf7d0',fontSize:13,fontWeight:700,margin:0}
  const action = {flex:'1 1 140px',background:'#fff',borderRadius:18,padding:16,textDecoration:'none',color:'#1e293b',boxShadow:'0 8px 24px rgba(15,23,42,0.07)',fontWeight:900,display:'flex',gap:10,alignItems:'center'}

  return (
    <div>
      <section style={{borderRadius:28,overflow:'hidden',color:'#fff',padding:'28px 22px',backgroundImage:'linear-gradient(135deg, rgba(2,44,34,0.92), rgba(15,23,42,0.72)), url(https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1600&q=80)',backgroundSize:'cover',backgroundPosition:'center',boxShadow:'0 20px 45px rgba(15,23,42,0.25)'}}>
        <p style={{display:'flex',alignItems:'center',gap:8,color:'#86efac',fontWeight:800,margin:0}}><Building2 size={18}/> RENTFLOW DASHBOARD</p>
        <h1 style={{fontSize:34,margin:'10px 0 4px'}}>Rent Collection</h1>
        <p style={{color:'#d1fae5',margin:0}}>{currentMonth} - {percent}% collected</p>

        <div style={{height:10,background:'rgba(255,255,255,0.25)',borderRadius:99,margin:'20px 0',overflow:'hidden'}}>
          <div style={{height:'100%',width:percent+'%',background:'linear-gradient(90deg,#22c55e,#a3e635)',borderRadius:99}} />
        </div>

        <div style={{display:'flex',gap:14,flexWrap:'wrap'}}>
          <div style={card}><p style={label}><Wallet size={17}/> Expected</p><h2 style={{margin:'8px 0 0'}}>Ksh {totalExpected.toLocaleString()}</h2></div>
          <div style={card}><p style={label}><TrendingUp size={17}/> Collected</p><h2 style={{margin:'8px 0 0',color:'#86efac'}}>Ksh {totalCollected.toLocaleString()}</h2></div>
          <div style={card}><p style={label}><AlertCircle size={17}/> Total Arrears</p><h2 style={{margin:'8px 0 0',color:'#fca5a5'}}>Ksh {arrearsTotal.toLocaleString()}</h2></div>
          <div style={card}><p style={label}><FileText size={17}/> Unpaid Invoices</p><h2 style={{margin:'8px 0 0',color:'#fde68a'}}>{unpaid.length}</h2></div>
        </div>
      </section>

      <div style={{display:'flex',gap:12,flexWrap:'wrap',marginTop:16}}>
        <Link to="/tenants" style={action}><Users size={20} color="#16a34a"/> Add Tenant</Link>
        <Link to="/payments" style={action}><Plus size={20} color="#16a34a"/> Record Payment</Link>
        <Link to="/invoices" style={action}><FileText size={20} color="#16a34a"/> Invoices</Link>
        <Link to="/arrears" style={action}><AlertCircle size={20} color="#dc2626"/> Arrears</Link>
      </div>

      <h3 style={{margin:'26px 0 12px'}}>Unpaid This Month</h3>
      {invoices.length===0 && (
        <div style={{background:'#fef3c7',color:'#92400e',padding:18,borderRadius:18,fontWeight:700}}>
          No invoices for {currentMonth} yet. Auto-invoices generate on the 1st.
        </div>
      )}
      {invoices.length>0 && unpaid.length===0 && (
        <div style={{background:'#dcfce7',color:'#166534',padding:18,borderRadius:18,display:'flex',gap:10,alignItems:'center',fontWeight:700}}>
          <CheckCircle2 /> All invoices paid this month
        </div>
      )}
      {unpaid.map(inv=>(
        <div key={inv.id} style={{background:'#fff',padding:16,margin:'10px 0',borderRadius:18,display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap',boxShadow:'0 8px 24px rgba(15,23,42,0.07)'}}>
          <div>
            <b>{inv.tenants?.full_name || 'Tenant'}</b>
            <div style={{color:'#64748b',fontSize:13}}>Unit {inv.units?.unit_name || '-'} - Ksh {(inv.amount||0).toLocaleString()} - Due {inv.due_date || '-'}</div>
          </div>
          <a href={waLink(inv)} target="_blank" rel="noreferrer" style={{textDecoration:'none'}}>
            <button style={{display:'flex',alignItems:'center',gap:8,background:'#16a34a',color:'#fff',border:0,padding:'11px 14px',borderRadius:12,fontWeight:800,cursor:'pointer'}}>
              <MessageCircle size={17}/> WhatsApp Reminder
            </button>
          </a>
        </div>
      ))}
    </div>
  )
}
