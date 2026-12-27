import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { Bell, AlertTriangle, CheckCircle2, ReceiptText, PartyPopper } from 'lucide-react'

export default function Notifications() {
  const [items, setItems] = useState([])

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: tenants } = await supabase.from('tenants').select('*').eq('user_id', user.id)
      const { data: payments } = await supabase.from('payments').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
      const { data: invoices } = await supabase.from('invoices').select('*').eq('user_id', user.id).eq('status', 'unpaid')

      const month = new Date().toISOString().slice(0, 7)
      const paidIds = new Set((payments || []).filter(p => p.month === month).map(p => p.tenant_id))
      const list = []

      ;(invoices || []).filter(i => i.month === month).forEach(i => {
        list.push({ id: 'inv' + i.id, type: 'invoice', title: 'Invoice created', text: `Ksh ${(i.amount || 0).toLocaleString()} invoice for ${i.month}, due ${i.due_date || ''}`, time: 'Auto-invoice' })
      })

      ;(tenants || []).forEach(t => {
        if (!paidIds.has(t.id)) list.push({ id: t.id, type: 'arrears', title: 'Rent not paid', text: `${t.full_name || t.name} has not paid rent this month`, time: 'This month' })
      })

      ;(payments || []).slice(0, 5).forEach(p => {
        list.push({ id: 'p' + p.id, type: 'payment', title: 'Payment received', text: `Ksh ${(p.amount || 0).toLocaleString()} received for ${p.month}`, time: new Date(p.created_at).toLocaleDateString() })
      })

      if (list.length === 0) list.push({ id: 'none', type: 'ok', title: 'All clear', text: 'All tenants have paid. No alerts.', time: 'Now' })
      setItems(list)
    }
    load()
  }, [])

  const styleFor = (type) => {
    if (type === 'arrears') return { bg: '#fef2f2', color: '#dc2626', Icon: AlertTriangle }
    if (type === 'payment') return { bg: '#dcfce7', color: '#16a34a', Icon: CheckCircle2 }
    if (type === 'invoice') return { bg: '#dbeafe', color: '#2563eb', Icon: ReceiptText }
    return { bg: '#dcfce7', color: '#16a34a', Icon: PartyPopper }
  }

  return (
    <div>
      <section style={{borderRadius:28,overflow:'hidden',color:'#fff',padding:'26px 22px',backgroundImage:'linear-gradient(135deg, rgba(2,44,34,0.94), rgba(15,23,42,0.72)), url(https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1600&q=80)',backgroundSize:'cover',backgroundPosition:'center',boxShadow:'0 20px 45px rgba(15,23,42,0.25)'}}>
        <p style={{display:'flex',gap:8,alignItems:'center',color:'#86efac',fontWeight:900,margin:0}}><Bell size={18}/> ALERTS</p>
        <h1 style={{fontSize:32,margin:'10px 0 6px'}}>Notifications</h1>
        <p style={{color:'#d1fae5',margin:0}}>{items.length} updates for your properties</p>
      </section>

      <div style={{display:'flex',flexDirection:'column',gap:12,marginTop:18}}>
        {items.map(n => {
          const s = styleFor(n.type)
          const Icon = s.Icon
          return (
            <div key={n.id} style={{background:'#fff',borderRadius:20,padding:16,display:'flex',gap:13,alignItems:'center',boxShadow:'0 10px 30px rgba(15,23,42,0.07)'}}>
              <span style={{width:46,height:46,borderRadius:15,background:s.bg,color:s.color,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}><Icon size={22}/></span>
              <div style={{flex:1}}>
                <b>{n.title}</b>
                <div style={{color:'#64748b',fontSize:14,marginTop:2}}>{n.text}</div>
              </div>
              <span style={{color:'#94a3b8',fontSize:12,whiteSpace:'nowrap'}}>{n.time}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
