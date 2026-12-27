import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { BarChart3, Wallet, Clock, Users, DoorOpen, Printer, CheckCircle2, AlertTriangle } from 'lucide-react'

export default function Reports() {
  const [payments, setPayments] = useState([])
  const [invoices, setInvoices] = useState([])
  const [tenants, setTenants] = useState([])
  const [units, setUnits] = useState([])
  const [month, setMonth] = useState(new Date().toISOString().slice(0,7))

  useEffect(() => { load() }, [month])

  async function load() {
    const { data:{ user } } = await supabase.auth.getUser()
    if (!user) return
    const [p,i,t,u] = await Promise.all([
      supabase.from('payments').select('*, tenants(full_name)').eq('user_id',user.id).eq('month',month).order('created_at',{ascending:false}),
      supabase.from('invoices').select('*, tenants(full_name), units(unit_name)').eq('user_id',user.id).eq('month',month),
      supabase.from('tenants').select('id').eq('user_id',user.id),
      supabase.from('units').select('id').eq('user_id',user.id),
    ])
    setPayments(p.data || [])
    setInvoices(i.data || [])
    setTenants(t.data || [])
    setUnits(u.data || [])
  }

  const collected = payments.reduce((s,p)=>s+(p.amount||0),0)
  const expected = invoices.reduce((s,i)=>s+(i.amount||0),0)
  const unpaidInvoices = invoices.filter(i=>i.status!=='paid')
  const unpaid = unpaidInvoices.reduce((s,i)=>s+(i.amount||0),0)
  const rate = expected ? Math.min(100, Math.round(collected/expected*100)) : 0
  const occupancy = units.length ? Math.round(tenants.length/units.length*100) : 0

  const card = {background:'#fff',borderRadius:22,padding:18,boxShadow:'0 10px 30px rgba(15,23,42,0.07)'}
  const iconBox = {width:44,height:44,borderRadius:14,background:'#dcfce7',color:'#16a34a',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}
  const input = {padding:'13px 14px',borderRadius:14,border:'1px solid #e2e8f0',background:'#fff',fontSize:15,outline:'none'}

  const stats = [
    {Icon:Wallet,label:'Collected',value:'Ksh '+collected.toLocaleString()},
    {Icon:BarChart3,label:'Expected',value:'Ksh '+expected.toLocaleString()},
    {Icon:Clock,label:'Unpaid',value:'Ksh '+unpaid.toLocaleString()},
    {Icon:Users,label:'Tenants',value:tenants.length},
    {Icon:DoorOpen,label:'Occupancy',value:occupancy+'%'},
  ]

  return (
    <div>
      <section style={{borderRadius:28,overflow:'hidden',color:'#fff',padding:'26px 22px',backgroundImage:'linear-gradient(135deg, rgba(2,44,34,0.94), rgba(15,23,42,0.70)), url(https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1600&q=80)',backgroundSize:'cover',backgroundPosition:'center',boxShadow:'0 20px 45px rgba(15,23,42,0.25)'}}>
        <p style={{display:'flex',gap:8,alignItems:'center',color:'#86efac',fontWeight:900,margin:0}}><BarChart3 size={18}/> REPORTS</p>
        <h1 style={{fontSize:32,margin:'10px 0 6px'}}>Monthly Report</h1>
        <p style={{color:'#d1fae5',margin:0}}>Collection performance for {month}</p>
      </section>

      <div style={{display:'flex',gap:10,flexWrap:'wrap',margin:'16px 0'}}>
        <input style={input} type="month" value={month} onChange={e=>setMonth(e.target.value)} />
        <button onClick={()=>window.print()} style={{display:'flex',alignItems:'center',gap:8,background:'#0f172a',color:'#fff',border:0,padding:'13px 18px',borderRadius:14,fontWeight:900,cursor:'pointer'}}>
          <Printer size={18}/> Download / Print PDF
        </button>
      </div>

      <div style={{...card,marginBottom:14}}>
        <div style={{display:'flex',justifyContent:'space-between',gap:12,flexWrap:'wrap'}}>
          <b>Collection Rate</b>
          <b style={{color:'#16a34a'}}>{rate}%</b>
        </div>
        <div style={{height:14,background:'#e2e8f0',borderRadius:999,overflow:'hidden',marginTop:12}}>
          <div style={{height:'100%',width:rate+'%',background:'linear-gradient(90deg,#16a34a,#22c55e)',borderRadius:999}} />
        </div>
        <p style={{color:'#64748b',margin:'10px 0 0',fontSize:14}}>Ksh {collected.toLocaleString()} collected from Ksh {expected.toLocaleString()} expected</p>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))',gap:12}}>
        {stats.map(({Icon,label,value})=>(
          <div key={label} style={card}>
            <span style={iconBox}><Icon size={20}/></span>
            <h3 style={{margin:'12px 0 2px'}}>{value}</h3>
            <p style={{color:'#64748b',margin:0,fontSize:13}}>{label}</p>
          </div>
        ))}
      </div>

      <div style={{...card,marginTop:16}}>
        <h3 style={{marginTop:0,display:'flex',gap:9,alignItems:'center'}}><CheckCircle2 size={20} color="#16a34a"/> Payments Received ({payments.length})</h3>
        {payments.length===0 && <p style={{color:'#94a3b8'}}>No payments recorded this month.</p>}
        {payments.map(p=>(
          <div key={p.id} style={{display:'flex',justifyContent:'space-between',gap:12,flexWrap:'wrap',padding:'11px 0',borderBottom:'1px solid #f1f5f9'}}>
            <span><b>{p.tenants?.full_name || 'Tenant'}</b><span style={{color:'#64748b'}}> - {p.mpesa_code || p.method || 'Cash'}</span></span>
            <b>Ksh {(p.amount||0).toLocaleString()}</b>
          </div>
        ))}
      </div>

      <div style={{...card,marginTop:16}}>
        <h3 style={{marginTop:0,display:'flex',gap:9,alignItems:'center'}}><AlertTriangle size={20} color="#dc2626"/> Unpaid Tenants ({unpaidInvoices.length})</h3>
        {unpaidInvoices.length===0 && <p style={{color:'#16a34a',fontWeight:800}}>All invoices paid for {month}.</p>}
        {unpaidInvoices.map(i=>(
          <div key={i.id} style={{display:'flex',justifyContent:'space-between',gap:12,flexWrap:'wrap',padding:'11px 0',borderBottom:'1px solid #f1f5f9'}}>
            <span><b>{i.tenants?.full_name || 'Tenant'}</b><span style={{color:'#64748b'}}> - Unit {i.units?.unit_name || '-'} - Due {i.due_date || '-'}</span></span>
            <b style={{color:'#dc2626'}}>Ksh {(i.amount||0).toLocaleString()}</b>
          </div>
        ))}
      </div>

      <p style={{color:'#64748b',fontSize:13,marginTop:14}}>Tip: Print, choose Save as PDF, send report to property owner on WhatsApp.</p>
    </div>
  )
}
