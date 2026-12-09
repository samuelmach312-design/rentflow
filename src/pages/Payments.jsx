import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Payments() {
  const [tenants, setTenants] = useState([])
  const [payments, setPayments] = useState([])
  const [form, setForm] = useState({ tenant_id: '', amount: '', month: new Date().toISOString().slice(0, 7), mpesa_code: '' })
  const [receipt, setReceipt] = useState(null)

  async function load() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data: t } = await supabase.from('tenants').select('*, units(unit_name, rent_amount)').eq('user_id', user.id)
    const { data: p } = await supabase.from('payments').select('*, tenants(full_name, phone, units(unit_name, rent_amount))').eq('user_id', user.id).order('created_at', { ascending: false })
    setTenants(t || []); setPayments(p || [])
  }
  useEffect(() => { load() }, [])

  async function add(e) {
    e.preventDefault()
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('payments').insert([{ tenant_id: form.tenant_id, amount: parseInt(form.amount), month: form.month, mpesa_code: form.mpesa_code, user_id: user.id }])
    setForm({ ...form, amount: '', mpesa_code: '' }); load()
  }

  // ARREARS: who hasn't paid for current month
  const currentMonth = new Date().toISOString().slice(0, 7)
  const paidThisMonthIds = new Set(payments.filter(p => p.month === currentMonth).map(p => p.tenant_id))
  const arrears = tenants.filter(t => !paidThisMonthIds.has(t.id))

  function receiptText(p) {
    return `RENT RECEIPT - RentFlow\nTenant: ${p.tenants?.full_name}\nUnit: ${p.tenants?.units?.unit_name}\nMonth: ${p.month}\nAmount: Ksh ${p.amount}\nM-Pesa Code: ${p.mpesa_code || 'Cash'}\nDate: ${new Date(p.created_at).toLocaleDateString()}\nThank you for your payment!`
  }

  function sendReceiptWhatsApp(p) {
    const phone = p.tenants?.phone?.replace(/[^0-9]/g, '') || ''
    const intl = phone.startsWith('254') ? phone : '254' + phone.replace(/^0/, '')
    window.open(`https://wa.me/${intl}?text=${encodeURIComponent(receiptText(p))}`, '_blank')
  }

  return (
    <div>
      <h1>Record Payment</h1>
      <form onSubmit={add} style={{ background: 'white', padding: 20, borderRadius: 10, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <select value={form.tenant_id} onChange={e => setForm({ ...form, tenant_id: e.target.value })} required><option value="">Select Tenant</option>{tenants.map(t => <option key={t.id} value={t.id}>{t.full_name} - {t.units?.unit_name} - Ksh {t.units?.rent_amount}</option>)}</select>
        <input placeholder="Amount" type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} required />
        <input type="month" value={form.month} onChange={e => setForm({ ...form, month: e.target.value })} required />
        <input placeholder="M-Pesa Code" value={form.mpesa_code} onChange={e => setForm({ ...form, mpesa_code: e.target.value })} />
        <button style={{ padding: '12px 20px', background: '#4f46e5', color: 'white', borderRadius: 10 }}>Save Payment</button>
      </form>

      <div style={{ background: '#fef2f2', padding: 18, borderRadius: 12, marginTop: 20 }}>
        <h3 style={{ color: '#ef4444' }}>⚠️ Arrears - Not Paid This Month ({currentMonth}) - {arrears.length} tenants</h3>
        {arrears.length === 0 ? <p style={{ marginTop: 8, color: '#16a34a' }}>All tenants have paid! 🎉</p> : arrears.map(t => (
          <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, background: 'white', padding: 12, borderRadius: 8 }}>
            <span><b>{t.full_name}</b> - Unit {t.units?.unit_name} - Owes Ksh {t.units?.rent_amount}</span>
            <a href={`https://wa.me/${(t.phone || '').replace(/[^0-9]/g, '').startsWith('254') ? (t.phone || '').replace(/[^0-9]/g, '') : '254' + (t.phone || '').replace(/[^0-9]/g, '').replace(/^0/, '')}?text=${encodeURIComponent(`Hi ${t.full_name}, your rent for ${currentMonth} of Ksh ${t.units?.rent_amount} is still pending. Please pay via M-Pesa. Thank you!`)}`} target="_blank"><button style={{ padding: '8px 12px', background: '#25D366', color: 'white', borderRadius: 8 }}>Remind</button></a>
          </div>
        ))}
      </div>

      <h3 style={{ marginTop: 20 }}>Recent Payments</h3>
      {payments.map(p => (
        <div key={p.id} style={{ background: 'white', padding: 15, margin: '10px 0', borderRadius: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>{p.tenants?.full_name} - Ksh {p.amount} - {p.month} - {p.mpesa_code || 'Cash'}</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => setReceipt(p)} style={{ padding: '8px 12px', background: '#0f172a', color: 'white', borderRadius: 8 }}>🧾 View Receipt</button>
            <button onClick={() => sendReceiptWhatsApp(p)} style={{ padding: '8px 12px', background: '#25D366', color: 'white', borderRadius: 8 }}>Send on WhatsApp</button>
          </div>
        </div>
      ))}

      {receipt && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, zIndex: 50 }} onClick={() => setReceipt(null)}>
          <div style={{ background: 'white', padding: 28, borderRadius: 16, maxWidth: 420, width: '100%' }} onClick={e => e.stopPropagation()}>
            <h2 style={{ textAlign: 'center' }}>RentFlow</h2>
            <p style={{ textAlign: 'center', color: '#64748b', fontSize: 13 }}>RENT RECEIPT</p>
            <hr style={{ margin: '14px 0' }} />
            <p><b>Tenant:</b> {receipt.tenants?.full_name}</p>
            <p><b>Unit:</b> {receipt.tenants?.units?.unit_name}</p>
            <p><b>Month:</b> {receipt.month}</p>
            <p><b>Amount:</b> Ksh {receipt.amount}</p>
            <p><b>M-Pesa Code:</b> {receipt.mpesa_code || 'Cash'}</p>
            <p><b>Date:</b> {new Date(receipt.created_at).toLocaleDateString()}</p>
            <hr style={{ margin: '14px 0' }} />
            <p style={{ textAlign: 'center', fontSize: 13, color: '#64748b' }}>Thank you for your payment!</p>
            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <button onClick={() => sendReceiptWhatsApp(receipt)} style={{ flex: 1, padding: 12, background: '#25D366', color: 'white', borderRadius: 8 }}>Send on WhatsApp</button>
              <button onClick={() => window.print()} style={{ flex: 1, padding: 12, background: '#0f172a', color: 'white', borderRadius: 8 }}>Print</button>
              <button onClick={() => setReceipt(null)} style={{ padding: 12, background: '#e2e8f0', borderRadius: 8 }}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
