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
    const { data: t } = await supabase.from('tenants').select('*, units(unit_name, rent_amount)').eq('user_id', user.id)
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
  return (
    <div>
      <h1>Tenants & Units</h1>
      <h3>1. Add Unit First</h3>
      <form onSubmit={addUnit} style={{ background: 'white', padding: 20, borderRadius: 10, display: 'flex', gap: 10, marginBottom: 20 }}>
        <select value={form.property_id} onChange={e => setForm({ ...form, property_id: e.target.value })} required><option value="">Select Property</option>{props.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        <input placeholder="Unit e.g. A1" value={form.unit_name} onChange={e => setForm({ ...form, unit_name: e.target.value })} required />
        <input placeholder="Rent e.g. 5000" type="number" value={form.rent_amount} onChange={e => setForm({ ...form, rent_amount: e.target.value })} required />
        <button>Add Unit</button>
      </form>
      <h3>2. Add Tenant</h3>
      <form onSubmit={addTenant} style={{ background: 'white', padding: 20, borderRadius: 10, display: 'flex', gap: 10 }}>
        <input placeholder="Full Name" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} required />
        <input placeholder="Phone 0712345678" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required />
        <select value={form.unit_id} onChange={e => setForm({ ...form, unit_id: e.target.value })} required><option value="">Select Unit</option>{units.map(u => <option key={u.id} value={u.id}>{u.unit_name} - Ksh {u.rent_amount}</option>)}</select>
        <button>Add Tenant</button>
      </form>
      <h3 style={{ marginTop: 20 }}>All Tenants</h3>
      {tenants.map(t => <div key={t.id} style={{ background: 'white', padding: 15, margin: '10px 0', borderRadius: 8 }}>{t.full_name} - {t.phone} - {t.units?.unit_name}</div>)}
    </div>
  )
}
