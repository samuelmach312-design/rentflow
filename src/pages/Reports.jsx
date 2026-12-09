import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Reports() {
  const [payments, setPayments] = useState([])
  const [tenants, setTenants] = useState([])
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7))

  async function load() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data: p } = await supabase.from('payments').select('*, tenants(full_name)').eq('user_id', user.id).eq('month', month)
    const { data: t } = await supabase.from('tenants').select('*, units(rent_amount)').eq('user_id', user.id)
    setPayments(p || []); setTenants(t || [])
  }
  useEffect(() => { load() }, [month])

  const collected = payments.reduce((s, p) => s + (p.amount || 0), 0)
  const expected = tenants.reduce((s, t) => s + (t.units?.rent_amount || 0), 0)
  const unpaid = expected - collected

  return (
    <div>
      <h1>Monthly Report</h1>
      <div style={{ display: 'flex', gap: 10, margin: '16px 0', alignItems: 'center' }}>
        <input type="month" value={month} onChange={e => setMonth(e.target.value)} style={{ maxWidth: 200 }} />
        <button onClick={() => window.print()} style={{ padding: '12px 20px', background: '#0f172a', color: 'white', borderRadius: 10 }}>📄 Download / Print PDF</button>
      </div>
      <div className="card">
        <h2 style={{ textAlign: 'center' }}>RentFlow - Monthly Report</h2>
        <p style={{ textAlign: 'center', color: '#64748b' }}>{month}</p>
        <hr style={{ margin: '16px 0' }} />
        <p><b>Total Tenants:</b> {tenants.length}</p>
        <p><b>Expected:</b> Ksh {expected.toLocaleString()}</p>
        <p><b>Collected:</b> Ksh {collected.toLocaleString()}</p>
        <p><b>Unpaid:</b> Ksh {unpaid.toLocaleString()}</p>
        <hr style={{ margin: '16px 0' }} />
        <h3>Payments Received</h3>
        {payments.length === 0 ? <p>No payments this month</p> : payments.map(p => <p key={p.id}>{p.tenants?.full_name} - Ksh {p.amount} - {p.mpesa_code || 'Cash'}</p>)}
        <h3 style={{ marginTop: 16 }}>Unpaid Tenants</h3>
        {tenants.filter(t => !payments.find(p => p.tenant_id === t.id)).map(t => <p key={t.id}>{t.full_name} - Owes Ksh {t.units?.rent_amount}</p>)}
      </div>
      <p style={{ marginTop: 12, fontSize: 13, color: '#64748b' }}>Tip: Click Download / Print PDF, then in print dialog choose Save as PDF. Send to owner on WhatsApp.</p>
    </div>
  )
}