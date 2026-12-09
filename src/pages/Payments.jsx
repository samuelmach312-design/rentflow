import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
export default function Payments() {
  const [tenants, setTenants] = useState([])
  const [payments, setPayments] = useState([])
  const [form, setForm] = useState({ tenant_id: '', amount: '', month: new Date().toISOString().slice(0, 7), mpesa_code: '' })
  async function load() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data: t } = await supabase.from('tenants').select('*').eq('user_id', user.id)
    const { data: p } = await supabase.from('payments').select('*, tenants(full_name)').eq('user_id', user.id).order('created_at', { ascending: false })
    setTenants(t || []); setPayments(p || [])
  }
  useEffect(() => { load() }, [])
  async function add(e) {
    e.preventDefault()
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('payments').insert([{ tenant_id: form.tenant_id, amount: parseInt(form.amount), month: form.month, mpesa_code: form.mpesa_code, user_id: user.id }])
    setForm({ ...form, amount: '', mpesa_code: '' }); load()
  }
  return (
    <div>
      <h1>Record Payment</h1>
      <form onSubmit={add} style={{ background: 'white', padding: 20, borderRadius: 10, display: 'flex', gap: 10 }}>
        <select value={form.tenant_id} onChange={e => setForm({ ...form, tenant_id: e.target.value })} required><option value="">Select Tenant</option>{tenants.map(t => <option key={t.id} value={t.id}>{t.full_name}</option>)}</select>
        <input placeholder="Amount" type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} required />
        <input type="month" value={form.month} onChange={e => setForm({ ...form, month: e.target.value })} required />
        <input placeholder="M-Pesa Code" value={form.mpesa_code} onChange={e => setForm({ ...form, mpesa_code: e.target.value })} />
        <button>Save Payment</button>
      </form>
      <h3 style={{ marginTop: 20 }}>Recent Payments</h3>
      {payments.map(p => <div key={p.id} style={{ background: 'white', padding: 15, margin: '10px 0', borderRadius: 8 }}>{p.tenants?.full_name} - Ksh {p.amount} - {p.month} - {p.mpesa_code}</div>)}
    </div>
  )
}
