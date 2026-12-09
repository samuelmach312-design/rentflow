import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Tenants() {
  const [tenants, setTenants] = useState([])
  const [units, setUnits] = useState([])
  const [props, setProps] = useState([])
  const [form, setForm] = useState({ full_name: '', phone: '', unit_id: '', property_id: '', unit_name: '', rent_amount: '' })

  async function load() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data: t } = await supabase.from('tenants').select('*, units(unit_name, rent_amount, property_id)').eq('user_id', user.id)
    const { data: u } = await supabase.from('units').select('*').eq('user_id', user.id)
    const { data: p } = await supabase.from('properties').select('*').eq('user_id', user.id)
    setTenants(t || []); setUnits(u || []); setProps(p || [])
  }
  useEffect(() => { load() }, [])

  async function addUnit(e) {
    e.preventDefault()
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('units').insert([{ property_id: form.property_id, unit_name: form.unit_name, rent_amount: parseInt(form.rent_amount), user_id: user.id }])
    setForm({ ...form, unit_name: '', rent_amount: '' }); load()
  }

  async function addTenant(e) {
    e.preventDefault()
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('tenants').insert([{ full_name: form.full_name, phone: form.phone, unit_id: form.unit_id, user_id: user.id }])
    setForm({ ...form, full_name: '', phone: '' }); load()
  }

  function whatsappLink(t) {
    const cleanPhone = t.phone.replace(/[^0-9]/g, '')
    const intl = cleanPhone.startsWith('254') ? cleanPhone : '254' + cleanPhone.replace(/^0/, '')
    const rent = t.units?.rent_amount || ''
    const unit = t.units?.unit_name || ''
    const msg = `Hi ${t.full_name}, this is a friendly reminder from RentFlow. Your rent for Unit ${unit} of Ksh ${rent} is due. Please pay via M-Pesa to avoid late fee. Thank you!`
    return `https://wa.me/${intl}?text=${encodeURIComponent(msg)}`
  }

  async function deleteTenant(id) {
    if (!confirm('Delete this tenant?')) return
    await supabase.from('tenants').delete().eq('id', id)
    load()
  }

  return (
    <div>
      <h1>Tenants & Units</h1>
      <p style={{ color: '#64748b', margin: '8px 0 20px' }}>Add units first, then add tenants. Send WhatsApp reminders in 1 click.</p>
      <h3>1. Add Unit First</h3>
      <form onSubmit={addUnit} style={{ background: 'white', padding: 20, borderRadius: 10, display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <select value={form.property_id} onChange={e => setForm({ ...form, property_id: e.target.value })} required><option value="">Select Property</option>{props.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        <input placeholder="Unit e.g. A1" value={form.unit_name} onChange={e => setForm({ ...form, unit_name: e.target.value })} required />
        <input placeholder="Rent e.g. 5000" type="number" value={form.rent_amount} onChange={e => setForm({ ...form, rent_amount: e.target.value })} required />
        <button style={{ padding: '12px 20px', background: '#4f46e5', color: 'white', borderRadius: 10 }}>Add Unit</button>
      </form>
      <h3>2. Add Tenant</h3>
      <form onSubmit={addTenant} style={{ background: 'white', padding: 20, borderRadius: 10, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <input placeholder="Full Name" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} required />
        <input placeholder="Phone 0712345678" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required />
        <select value={form.unit_id} onChange={e => setForm({ ...form, unit_id: e.target.value })} required><option value="">Select Unit</option>{units.map(u => <option key={u.id} value={u.id}>{u.unit_name} - Ksh {u.rent_amount}</option>)}</select>
        <button style={{ padding: '12px 20px', background: '#0f172a', color: 'white', borderRadius: 10 }}>Add Tenant</button>
      </form>
      <h3 style={{ marginTop: 24 }}>All Tenants ({tenants.length})</h3>
      {tenants.map(t => (
        <div key={t.id} style={{ background: 'white', padding: 16, margin: '10px 0', borderRadius: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <div style={{ fontWeight: 700 }}>{t.full_name}</div>
            <div style={{ fontSize: 13, color: '#64748b' }}>{t.phone} - Unit {t.units?.unit_name} - Ksh {t.units?.rent_amount}</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <a href={whatsappLink(t)} target="_blank" rel="noreferrer"><button style={{ padding: '9px 14px', background: '#25D366', color: 'white', borderRadius: 8 }}>WhatsApp Reminder</button></a>
            <button onClick={() => deleteTenant(t.id)} style={{ padding: '9px 12px', background: '#fee2e2', color: '#ef4444', borderRadius: 8 }}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  )
}