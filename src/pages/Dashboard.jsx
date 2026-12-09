import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
export default function Dashboard() {
  const [tenants, setTenants] = useState([])
  const [payments, setPayments] = useState([])
  const currentMonth = new Date().toISOString().slice(0, 7)
  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: t } = await supabase.from('tenants').select('*, units(rent_amount, unit_name)').eq('user_id', user.id)
      const { data: p } = await supabase.from('payments').select('*').eq('month', currentMonth).eq('user_id', user.id)
      setTenants(t || []); setPayments(p || [])
    }
    load()
  }, [])
  const totalExpected = tenants.reduce((sum, t) => sum + (t.units?.rent_amount || 0), 0)
  const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0)
  const unpaid = tenants.filter(t => !payments.find(p => p.tenant_id === t.id))
  return (
    <div>
      <h1>Dashboard - {currentMonth}</h1>
      <div style={{ display: 'flex', gap: 20, margin: '20px 0' }}>
        <div style={{ background: 'white', padding: 20, borderRadius: 10, flex: 1 }}><p>Expected</p><h2>Ksh {totalExpected.toLocaleString()}</h2></div>
        <div style={{ background: 'white', padding: 20, borderRadius: 10, flex: 1 }}><p>Collected</p><h2 style={{ color: 'green' }}>Ksh {totalCollected.toLocaleString()}</h2></div>
        <div style={{ background: 'white', padding: 20, borderRadius: 10, flex: 1 }}><p>Unpaid</p><h2 style={{ color: 'red' }}>{unpaid.length}</h2></div>
      </div>
      <h3>Unpaid This Month</h3>
      {unpaid.map(t => (
        <div key={t.id} style={{ background: 'white', padding: 15, margin: '10px 0', borderRadius: 8, display: 'flex', justifyContent: 'space-between' }}>
          <span>{t.full_name} - {t.units?.unit_name} - Ksh {t.units?.rent_amount}</span>
          <a href={`https://wa.me/254${t.phone.slice(1)}?text=Hi ${t.full_name}, your rent of Ksh ${t.units?.rent_amount} for ${currentMonth} is still pending.`} target="_blank"><button>Send WhatsApp</button></a>
        </div>
      ))}
      {unpaid.length === 0 && <p>All tenants have paid!</p>}
    </div>
  )
}
