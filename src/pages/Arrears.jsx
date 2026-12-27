import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { AlertTriangle, MessageCircle, Home, User, Clock, Wallet } from 'lucide-react'

export default function Arrears() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    const { data:{ user } } = await supabase.auth.getUser()
    if (!user) { setLoading(false); return }
    const { data, error } = await supabase
      .from('invoices')
      .select('*, tenants(full_name, phone), units(unit_name)')
      .eq('user_id', user.id)
      .neq('status', 'paid')
      .order('due_date', { ascending:true })
    if (error) alert(error.message)
    setRows(data || [])
    setLoading(false)
  }

  function daysLate(due) {
    if (!due) return 0
    return Math.max(0, Math.floor((new Date() - new Date(due)) / 86400000))
  }

  function whatsappLink(inv) {
    let phone = (inv.tenants?.phone || '').replace(/\D/g,'')
    if (phone.startsWith('0')) phone = '254' + phone.slice(1)
    const msg = `Hi ${inv.tenants?.full_name || ''}, rent ya ${inv.units?.unit_name || 'unit'} ya ${inv.month} ni Ksh ${inv.amount.toLocaleString()}, ilikuwa due ${inv.due_date}. Tafadhali lipa ama uniambie plan yako. Asante.`
    return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`
  }

  const total = rows.reduce((s,i)=>s+(i.amount||0),0)
  const card = {background:'#fff',borderRadius:22,padding:18,boxShadow:'0 10px 30px rgba(15,23,42,0.07)'}
  const iconBox = {width:44,height:44,borderRadius:14,background:'#fef2f2',color:'#dc2626',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}

  return (
    <div>
      <section style={{borderRadius:28,overflow:'hidden',color:'#fff',padding:'26px 22px',backgroundImage:'linear-gradient(135deg, rgba(69,10,10,0.94), rgba(15,23,42,0.72)), url(https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1600&q=80)',backgroundSize:'cover',backgroundPosition:'center',boxShadow:'0 20px 45px rgba(15,23,42,0.25)'}}>
        <p style={{display:'flex',gap:8,alignItems:'center',color:'#fca5a5',fontWeight:900,margin:0}}><AlertTriangle size={18}/> ARREARS</p>
        <h1 style={{fontSize:32,margin:'10px 0 6px'}}>Unpaid Rent</h1>
        <p style={{color:'#fee2e2',margin:0}}>{rows.length} unpaid invoices - Ksh {total.toLocaleString()} owed</p>
      </section>

      <div style={{...card,margin:'16px 0',display:'flex',gap:13,alignItems:'center'}}>
        <span style={iconBox}><Wallet size={21}/></span>
        <div>
          <h3 style={{margin:0}}>Ksh {total.toLocaleString()}</h3>
          <p style={{color:'#64748b',margin:'2px 0 0',fontSize:13}}>Total arrears to collect</p>
        </div>
      </div>

      {loading && <div style={{...card,textAlign:'center',color:'#94a3b8'}}>Loading arrears...</div>}
      {!loading && rows.length===0 && (
        <div style={{...card,textAlign:'center',color:'#16a34a',fontWeight:800}}>
          No arrears. All rent is paid.
        </div>
      )}

      {rows.map(inv=>(
        <div key={inv.id} style={{...card,marginTop:12,display:'flex',justifyContent:'space-between',gap:14,flexWrap:'wrap',alignItems:'center'}}>
          <div style={{display:'flex',gap:13,alignItems:'center'}}>
            <span style={iconBox}><AlertTriangle size={21}/></span>
            <div>
              <b style={{display:'flex',gap:6,alignItems:'center'}}><User size={15}/> {inv.tenants?.full_name || 'Tenant'}</b>
              <div style={{color:'#64748b',fontSize:13,display:'flex',gap:12,flexWrap:'wrap',marginTop:4}}>
                <span style={{display:'flex',gap:4,alignItems:'center'}}><Home size={13}/> {inv.units?.unit_name || 'Unit'}</span>
                <span>{inv.month}</span>
                <span style={{display:'flex',gap:4,alignItems:'center',color:'#dc2626',fontWeight:800}}><Clock size={13}/> {daysLate(inv.due_date)} days late</span>
              </div>
            </div>
          </div>
          <div style={{display:'flex',gap:9,alignItems:'center',flexWrap:'wrap'}}>
            <b style={{fontSize:17}}>Ksh {(inv.amount||0).toLocaleString()}</b>
            <a href={whatsappLink(inv)} target="_blank" rel="noreferrer" style={{textDecoration:'none'}}>
              <button style={{display:'flex',gap:7,alignItems:'center',background:'#22c55e',color:'#fff',border:0,padding:'11px 13px',borderRadius:13,fontWeight:900,cursor:'pointer'}}>
                <MessageCircle size={17}/> Remind
              </button>
            </a>
          </div>
        </div>
      ))}
    </div>
  )
}
