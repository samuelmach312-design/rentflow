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
      const { data: p } = await supabase.from('payments').select('*').eq('user_id', user.id).eq('month', currentMonth)
      setTenants(t || [])
      setPayments(p || [])
    }
    load()
  }, [])

  const totalExpected = tenants.reduce((sum, t) => sum + (t.units?.rent_amount || 0), 0)
  const totalCollected = payments.reduce((sum, p) => sum + (p.amount || 0), 0)
  const unpaid = tenants.filter(t => !payments.find(p => p.tenant_id === t.id))

  function waLink(t) {
    const phone = (t.phone || '').replace(/[^0-9]/g, '')
    const intl = phone.startsWith('254') ? phone : '254' + phone.replace(/^0/, '')
    return `https://wa.me/${intl}?text=${encodeURIComponent(`Hi ${t.full_name}, your rent of Ksh ${t.units?.rent_amount} for ${currentMonth} is still pending. Kindly pay. - RentFlow`)}`
  }

  return (
    <div>
      <h1>Dashboard - {currentMonth}</h1>
      <div style={{ display: 'flex', gap: 20, margin: '20px 0', flexWrap: 'wrap' }}>
        <div style={{ background: 'white', padding: 20, borderRadius: 10, flex: 1, minWidth: 140 }}>
          <p>Expected</p><h2>Ksh {totalExpected.toLocaleString()}</h2>
        </div>
        <div style={{ background: 'white', padding: 20, borderRadius: 10, flex: 1, minWidth: 140 }}>
          <p>Collected</p><h2 style={{ color: 'green' }}>Ksh {totalCollected.toLocaleString()}</h2>
        </div>
        <div style={{ background: 'white', padding: 20, borderRadius: 10, flex: 1, minWidth: 140 }}>
          <p>Unpaid Tenants</p><h2 style={{ color: 'red' }}>{unpaid.length}</h2>
        </div>
      </div>

      <h3>Unpaid This Month</h3>
      {unpaid.length === 0 && <p style={{ color: '#16a34a' }}>All tenants have paid! 🎉</p>}
      {unpaid.map(t => (
        <div key={t.id} style={{ background: 'white', padding: 15, margin: '10px 0', borderRadius: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span>{t.full_name} - {t.units?.unit_name} - Ksh {t.units?.rent_amount}</span>
          <a href={waLink(t)} target="_blank" rel="noreferrer">
            <button>Send WhatsApp Reminder</button>
          </a>
        </div>
      ))}
    </div>
  )
}