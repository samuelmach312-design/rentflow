import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Tenants() {
  const [properties, setProperties] = useState([])
  const [units, setUnits] = useState([])
  const [tenants, setTenants] = useState([])
  const [unitForm, setUnitForm] = useState({ property_id: '', unit_name: '', rent_amount: '' })
  const [tenantForm, setTenantForm] = useState({ full_name: '', phone: '', unit_id: '' })

  async function load() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data: p } = await supabase.from('properties').select('*').eq('user_id', user.id)
    const { data: u } = await supabase.from('units').select('*, properties(name)').eq('user_id', user.id)
    const { data: t } = await supabase.from('tenants').select('*, units(unit_name, rent_amount, properties(name))').eq('user_id', user.id)
    setProperties(p || []); setUnits(u || []); setTenants(t || [])
  }
  useEffect(() => { load() }, [])

  async function addUnit(e) {
    e.preventDefault()
    const { data: { user } } = await supabase.auth.getUser()
    const { error } = await supabase.from('units').insert([{ ...unitForm, rent_amount: parseInt(unitForm.rent_amount), user_id: user.id }])
    if (error) alert(error.message); else { setUnitForm({ property_id: '', unit_name: '', rent_amount: '' }); load() }
  }
  async function addTenant(e) {
    e.preventDefault()
    const { data: { user } } = await supabase.auth.getUser()
    const { error } = await supabase.from('tenants').insert([{ ...tenantForm, user_id: user.id }])
    if (error) alert(error.message); else { setTenantForm({ full_name: '', phone: '', unit_id: '' }); load() }
  }
  async function deleteTenant(id, name) {
    if (!confirm(`Delete ${name} and all their payment history? This cannot be undone.`)) return
    await supabase.from('payments').delete().eq('tenant_id', id)
    const { error } = await supabase.from('tenants').delete().eq('id', id)
    if (error) alert(error.message)
    else alert(`${name} deleted successfully`)
    load()
  }
  async function deleteUnit(id, name) {
    const hasTenant = tenants.find(t => t.unit_id === id)
    if (hasTenant) { alert(`Cannot delete Unit ${name} - ${hasTenant.full_name} is still in it. Delete tenant first.`); return }
    if (!confirm(`Delete Unit ${name}?`)) return
    const { error } = await supabase.from('units').delete().eq('id', id)
    if (error) alert(error.message)
    load()
  }
  function waLink(t) {
    const phone = (t.phone || '').replace(/[^0-9]/g, '')
    const intl = phone.startsWith('254') ? phone : '254' + phone.replace(/^0/, '')
    return `https://wa.me/${intl}?text=${encodeURIComponent(`Hi ${t.full_name}, your rent of Ksh ${t.units?.rent_amount} is due. Kindly pay. - RentFlow`)}`
  }

  return (
    <div>
      <h1>Tenants & Units</h1>
      <p style={{ color: '#64748b', margin: '8px 0 22px' }}>Add units first, then add tenants. Send WhatsApp reminders in 1 click.</p>

      <div className="card">
        <h3>1. Add Unit First</h3>
        <form onSubmit={addUnit} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
          <select className="input" style={{ maxWidth: 200 }} value={unitForm.property_id} onChange={e => setUnitForm({ ...unitForm, property_id: e.target.value })} required><option value="">Select Property</option>{properties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
          <input className="input" style={{ maxWidth: 200 }} placeholder="Unit e.g. A1" value={unitForm.unit_name} onChange={e => setUnitForm({ ...unitForm, unit_name: e.target.value })} required />
          <input className="input" style={{ maxWidth: 200 }} placeholder="Rent e.g. 5000" type="number" value={unitForm.rent_amount} onChange={e => setUnitForm({ ...unitForm, rent_amount: e.target.value })} required />
          <button className="btn-primary">+ Add Unit</button>
        </form>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
          {units.map(u => (
            <div key={u.id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '8px 12px', borderRadius: 8, fontSize: 13 }}>
              {u.properties?.name} - {u.unit_name} - Ksh {u.rent_amount} <button onClick={() => deleteUnit(u.id, u.unit_name)} style={{ marginLeft: 6, background: 'none', color: '#dc2626', cursor: 'pointer', fontWeight: 700 }}>✕</button>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>2. Add Tenant</h3>
        <form onSubmit={addTenant} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
          <input className="input" style={{ maxWidth: 220 }} placeholder="Full Name" value={tenantForm.full_name} onChange={e => setTenantForm({ ...tenantForm, full_name: e.target.value })} required />
          <input className="input" style={{ maxWidth: 200 }} placeholder="Phone 0712345678" value={tenantForm.phone} onChange={e => setTenantForm({ ...tenantForm, phone: e.target.value })} required />
          <select className="input" style={{ maxWidth: 200 }} value={tenantForm.unit_id} onChange={e => setTenantForm({ ...tenantForm, unit_id: e.target.value })} required><option value="">Select Unit</option>{units.map(u => <option key={u.id} value={u.id}>{u.properties?.name} - {u.unit_name} - Ksh {u.rent_amount}</option>)}</select>
          <button className="btn-primary">+ Add Tenant</button>
        </form>
      </div>

      <h3 style={{ margin: '6px 0 12px' }}>All Tenants ({tenants.length})</h3>
      {tenants.length === 0 && <div className="card" style={{ textAlign: 'center', color: '#94a3b8' }}>No tenants yet. Add your first tenant above.</div>}
      {tenants.map(t => (
        <div key={t.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', padding: '16px 20px' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{t.full_name}</div>
            <div style={{ color: '#64748b', fontSize: 13 }}>{t.units?.properties?.name} • Unit {t.units?.unit_name} • Ksh {t.units?.rent_amount} • {t.phone}</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <a href={waLink(t)} target="_blank" rel="noreferrer"><button className="btn-green">WhatsApp</button></a>
            <button className="btn-danger" onClick={() => deleteTenant(t.id, t.full_name)}>🗑 Delete Tenant</button>
          </div>
        </div>
      ))}
    </div>
  )
}