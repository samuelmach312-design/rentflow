import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
export default function Notifications() {
  const [items, setItems] = useState([])
  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: tenants } = await supabase.from('tenants').select('*').eq('user_id', user.id)
      const { data: payments } = await supabase.from('payments').select('*').eq('user_id', user.id)
      const month = new Date().toISOString().slice(0, 7)
      const paidIds = new Set((payments || []).filter(p => new Date(p.created_at).toISOString().slice(0, 7) === month).map(p => p.tenant_id))
      const list = []
      ;(tenants || []).forEach(t => {
        if (!paidIds.has(t.id)) list.push({ id: t.id, text: `⚠️ ${t.full_name || t.name} has NOT paid rent this month`, time: 'This month' })
      })
      ;(payments || []).slice(0, 5).forEach(p => list.push({ id: 'p' + p.id, text: `✅ Payment Ksh ${(p.amount || 0).toLocaleString()} received`, time: new Date(p.created_at).toLocaleDateString() }))
      if (list.length === 0) list.push({ id: 'none', text: '🎉 All tenants have paid! No alerts.', time: 'Now' })
      setItems(list)
    }
    load()
  }, [])
  return (
    <div>
      <h1>🔔 Notifications</h1>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>
        {items.map(n => (
          <div key={n.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{n.text}</span><span style={{ color: '#94a3b8', fontSize: 12 }}>{n.time}</span>
          </div>
        ))}
      </div>
    </div>
  )
}