import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Caretakers() {
  const [list, setList] = useState([])
  const [props, setProps] = useState([])
  const [form, setForm] = useState({ caretaker_name: '', caretaker_phone: '', caretaker_email: '', property_id: '' })

  async function load() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data: c } = await supabase.from('caretakers').select('*, properties(name)').eq('landlord_id', user.id)
    const { data: p } = await supabase.from('properties').select('*').eq('user_id', user.id)
    setList(c || []); setProps(p || [])
  }
  useEffect(() => { load() }, [])

  async function add(e) {
    e.preventDefault()
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('caretakers').insert([{ ...form, landlord_id: user.id }])
    setForm({ caretaker_name: '', caretaker_phone: '', caretaker_email: '', property_id: '' })
    load()
    alert('Caretaker added! Tell them to sign up on RentFlow with email: ' + form.caretaker_email)
  }

  async function del(id) {
    if (!confirm('Remove this caretaker?')) return
    await supabase.from('caretakers').delete().eq('id', id)
    load()
  }

  return (
    <div>
      <h1>Caretakers</h1>
      <p style={{ color: '#64748b', margin: '8px 0 20px' }}>Add caretaker for your plots. They can collect rent and send reminders, but cannot see your total money or delete tenants.</p>
      <form onSubmit={add} style={{ background: 'white', padding: 20, borderRadius: 10, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <input placeholder="Caretaker Name" value={form.caretaker_name} onChange={e => setForm({ ...form, caretaker_name: e.target.value })} required />
        <input placeholder="Phone 0712345678" value={form.caretaker_phone} onChange={e => setForm({ ...form, caretaker_phone: e.target.value })} required />
        <input placeholder="Email for login" value={form.caretaker_email} onChange={e => setForm({ ...form, caretaker_email: e.target.value })} required />
        <select value={form.property_id} onChange={e => setForm({ ...form, property_id: e.target.value })}><option value="">All Properties (or select one)</option>{props.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        <button style={{ padding: '12px 20px', background: '#4f46e5', color: 'white', borderRadius: 10 }}>Add Caretaker</button>
      </form>
      <h3 style={{ marginTop: 20 }}>My Caretakers ({list.length})</h3>
      {list.map(c => (
        <div key={c.id} style={{ background: 'white', padding: 16, margin: '10px 0', borderRadius: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div><b>{c.caretaker_name}</b><div style={{ fontSize: 13, color: '#64748b' }}>{c.caretaker_phone} • {c.caretaker_email} • {c.properties?.name || 'All Properties'}</div></div>
          <button onClick={() => del(c.id)} style={{ padding: '8px 12px', background: '#fee2e2', color: '#ef4444', borderRadius: 8 }}>Remove</button>
        </div>
      ))}
    </div>
  )
}