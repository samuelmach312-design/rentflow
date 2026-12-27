import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { Wallet, TrendingUp, AlertCircle, MessageCircle, CheckCircle2, Building2 } from 'lucide-react'

export default function Dashboard() {
  const [tenants, setTenants] = useState([])
  const [payments, setPayments] = useState([])
  const currentMonth = new Date().toISOString().slice(0, 7)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: t } = await supabase.from('tenants').select('*, units(rent_amount, unit_name)').eq('user_id', user.id)
      const { data: p } = await supabase.from('payments').select('*').eq('user_id', user.id).eq('month', currentMonth)
      setTenants(t || [])
      setPayments(p || [])
    }
    load()
  }, [])

  const totalExpected = tenants.reduce((sum, t) => sum + (t.units?.rent_amount || 0), 0)
  const totalCollected = payments.reduce((sum, p) => sum + (p.amount || 0), 0)
  const unpaid = tenants.filter(t => !payments.find(p => p.tenant_id === t.id))
  const percent = totalExpected > 0 ? Math.min(100, Math.round(totalCollected / totalExpected * 100)) : 0

  function waLink(t) {
    const phone = (t.phone || '').replace(/[^0-9]/g, '')
    const intl = phone.startsWith('254') ? phone : '254' + phone.replace(/^0/, '')
    return `https://wa.me/${intl}?text=${encodeURIComponent(`Hi ${t.full_name}, your rent of Ksh ${t.units?.rent_amount} for ${currentMonth} is still pending. Kindly pay. - RentFlow`)}`
  }

  const card = {background:'rgba(255,255,255,0.14)',backdropFilter:'blur(14px)',border:'1px solid rgba(255,255,255,0.25)',borderRadius:20,padding:18,flex:1,minWidth:140,color:'#fff'}
  const label = {display:'flex',alignItems:'center',gap:8,color:'#bbf7d0',fontSize:13,fontWeight:700,margin:0}

  return (
    <div>
      <section style={{
        borderRadius:28,overflow:'hidden',color:'#fff',padding:'28px 22px',
        backgroundImage:'linear-gradient(135deg, rgba(2,44,34,0.92), rgba(15,23,42,0.72)), url(https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1600&q=80)',
        backgroundSize:'cover',backgroundPosition:'center',
        boxShadow:'0 20px 45px rgba(15,23,42,0.25)'
      }}>
        <p style={{display:'flex',alignItems:'center',gap:8,color:'#86efac',fontWeight:800,margin:0}}><Building2 size={18}/> RENTFLOW DASHBOARD</p>
        <h1 style={{fontSize:34,margin:'10px 0 4px'}}>Rent Collection</h1>
        <p style={{color:'#d1fae5',margin:0}}>{currentMonth} - {percent}% collected</p>

        <div style={{height:10,background:'rgba(255,255,255,0.25)',borderRadius:99,margin:'20px 0',overflow:'hidden'}}>
          <div style={{height:'100%',width:percent + '%',background:'linear-gradient(90deg,#22c55e,#a3e635)',borderRadius:99}} />
        </div>

        <div style={{display:'flex',gap:14,flexWrap:'wrap'}}>
          <div style={card}><p style={label}><Wallet size={17}/> Expected</p><h2 style={{margin:'8px 0 0'}}>Ksh {totalExpected.toLocaleString()}</h2></div>
          <div style={card}><p style={label}><TrendingUp size={17}/> Collected</p><h2 style={{margin:'8px 0 0',color:'#86efac'}}>Ksh {totalCollected.toLocaleString()}</h2></div>
          <div style={card}><p style={label}><AlertCircle size={17}/> Unpaid Tenants</p><h2 style={{margin:'8px 0 0',color:'#fca5a5'}}>{unpaid.length}</h2></div>
        </div>
      </section>

      <h3 style={{margin:'26px 0 12px'}}>Unpaid This Month</h3>
      {unpaid.length === 0 && (
        <div style={{background:'#dcfce7',color:'#166534',padding:18,borderRadius:18,display:'flex',gap:10,alignItems:'center',fontWeight:700}}>
          <CheckCircle2 /> All tenants have paid
        </div>
      )}
      {unpaid.map(t => (
        <div key={t.id} style={{background:'#fff',padding:16,margin:'10px 0',borderRadius:18,display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap',boxShadow:'0 8px 24px rgba(15,23,42,0.07)'}}>
          <div>
            <b>{t.full_name}</b>
            <div style={{color:'#64748b',fontSize:13}}>{t.units?.unit_name} - Ksh {(t.units?.rent_amount || 0).toLocaleString()}</div>
          </div>
          <a href={waLink(t)} target="_blank" rel="noreferrer" style={{textDecoration:'none'}}>
            <button style={{display:'flex',alignItems:'center',gap:8,background:'#16a34a',color:'#fff',border:0,padding:'11px 14px',borderRadius:12,fontWeight:800,cursor:'pointer'}}>
              <MessageCircle size={17}/> WhatsApp Reminder
            </button>
          </a>
        </div>
      ))}
    </div>
  )
}
