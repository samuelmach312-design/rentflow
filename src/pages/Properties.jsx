import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Properties() {
  const [properties, setProperties] = useState([])
  const [form, setForm] = useState({ name: '', location: '' })

  async function load() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase.from('properties').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
    setProperties(data || [])
  }
  useEffect(() => { load() }, [])

  async function add(e) {
    e.preventDefault()
    const { data: { user } } = await supabase.auth.getUser()
    const { error } = await supabase.from('properties').insert([{ ...form, user_id: user.id }])
    if (error) alert(error.message)
    else { setForm({ name: '', location: '' }); load() }
  }

  async function deleteProperty(id, name) {
    if (!confirm(`Delete property "${name}" and ALL its units, tenants and payments? This cannot be undone.`)) return
    // 1. Get units in this property
    const { data: units } = await supabase.from('units').select('id').eq('property_id', id)
    const unitIds = (units || []).map(u => u.id)
    // 2. Get tenants in those units
    let tenantIds = []
    if (unitIds.length > 0) {
      const { data: tenants } = await supabase.from('tenants').select('id').in('unit_id', unitIds)
      tenantIds = (tenants || []).map(t => t.id)
    }
    // 3. Delete payments for those tenants
    if (tenantIds.length > 0) {
      await supabase.from('payments').delete().in('tenant_id', tenantIds)
    }
    // 4. Delete tenants
    if (unitIds.length > 0) {
      await supabase.from('tenants').delete().in('unit_id', unitIds)
    }
    // 5. Delete units
    await supabase.from('units').delete().eq('property_id', id)
    // 6. Delete property
    const { error } = await supabase.from('properties').delete().eq('id', id)
    if (error) alert(error.message)
    else alert(`Property "${name}" deleted successfully`)
    load()
  }

  return (
    <div>
      <h1>Properties</h1>
      <p style={{ color: '#64748b', margin: '8px 0 22px' }}>Your plots / buildings. Delete removes everything inside it.</p>

      <div className="card">
        <h3>Add Property</h3>
        <form onSubmit={add} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
          <input className="input" style={{ maxWidth: 250 }} placeholder="Property Name e.g. Kangema Plot" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          <input className="input" style={{ maxWidth: 250 }} placeholder="Location e.g. Kangema" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} required />
          <button className="btn-primary">+ Add Property</button>
        </form>
      </div>

      <h3 style={{ margin: '6px 0 12px' }}>All Properties ({properties.length})</h3>
      {properties.length === 0 && <div className="card" style={{ textAlign: 'center', color: '#94a3b8' }}>No properties yet. Add your first property above.</div>}
      {properties.map(p => (
        <div key={p.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', padding: '16px 20px' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{p.name}</div>
            <div style={{ color: '#64748b', fontSize: 13 }}>{p.location}</div>
          </div>
          <button className="btn-danger" onClick={() => deleteProperty(p.id, p.name)}>🗑 Delete Property</button>
        </div>
      ))}
    </div>
  )
}