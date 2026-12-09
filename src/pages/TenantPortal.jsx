import { useState } from 'react'
import { supabase } from '../supabaseClient'

export default function TenantPortal() {
  const [phone, setPhone] = useState('')
  const [result, setResult] = useState(null)
  const [searched, setSearched] = useState(false)

  async function check(e) {
    e.preventDefault()
    const clean = phone.replace(/[^0-9]/g, '')
    const variants = [phone, clean, '0' + clean.replace(/^254/, ''), '254' + clean.replace(/^0/, '')]
    const { data: t } = await supabase.from('tenants').select('*, units(unit_name, rent_amount)').in('phone', variants)
    if (!t || t.length === 0) { setResult(null); setSearched(true); return }
    const tenant = t[0]
    const { data: pays } = await supabase.from('payments').select('*').eq('tenant_id', tenant.id).order('created_at', { ascending: false })
    setResult({ tenant, pays: pays || [] })
    setSearched(true)
  }

  return (
    <div style={{ maxWidth: 500, margin: '40px auto', padding: 20 }}>
      <h1 style={{ textAlign: 'center' }}>Tenant Portal</h1>
      <p style={{ textAlign: 'center', color: '#64748b', margin: '10px 0 20px' }}>Enter your phone to check your rent balance</p>
      <form onSubmit={check} style={{ display: 'flex', gap: 10 }}>
        <input placeholder="0712345678" value={phone} onChange={e => setPhone(e.target.value)} required />
        <button style={{ padding: '12px 20px', background: '#4f46e5', color: 'white', borderRadius: 10 }}>Check</button>
      </form>
      {searched && !result && <p style={{ marginTop: 20, textAlign: 'center', color: '#ef4444' }}>No tenant found with that phone. Ask your landlord to add you.</p>}
      {result && (
        <div className="card" style={{ marginTop: 20 }}>
          <h2>{result.tenant.full_name}</h2>
          <p>Unit {result.tenant.units?.unit_name} - Rent Ksh {result.tenant.units?.rent_amount}</p>
          <hr style={{ margin: '14px 0' }} />
          <h3>Payment History</h3>
          {result.pays.length === 0 ? <p>No payments recorded yet.</p> : result.pays.map(p => <p key={p.id}>{p.month} - Ksh {p.amount} - {p.mpesa_code || 'Cash'}</p>)}
          <p style={{ marginTop: 14, fontSize: 13, color: '#64748b' }}>If balance is wrong, contact your landlord / caretaker.</p>
        </div>
      )}
      <p style={{ textAlign: 'center', marginTop: 20 }}><a href="/">Back to RentFlow</a></p>
    </div>
  )
}