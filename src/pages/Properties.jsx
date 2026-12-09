import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
export default function Properties() {
  const [props, setProps] = useState([])
  const [name, setName] = useState('')
  const [location, setLocation] = useState('')
  async function load() {
    const { data: { user } } = await supabase.auth.getUser()
    const { data } = await supabase.from('properties').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
    setProps(data || [])
  }
  useEffect(() => { load() }, [])
  async function add(e) {
    e.preventDefault()
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('properties').insert([{ name, location, user_id: user.id }])
    setName(''); setLocation(''); load()
  }
  return (
    <div>
      <h1>Properties</h1>
      <form onSubmit={add} style={{ background: 'white', padding: 20, borderRadius: 10, display: 'flex', gap: 10 }}>
        <input placeholder="Property Name e.g. Sunrise Apartments" value={name} onChange={e => setName(e.target.value)} required style={{ flex: 1, padding: 10 }} />
        <input placeholder="Location e.g. Chuka" value={location} onChange={e => setLocation(e.target.value)} style={{ flex: 1, padding: 10 }} />
        <button>Add Property</button>
      </form>
      {props.map(p => <div key={p.id} style={{ background: 'white', padding: 15, margin: '10px 0', borderRadius: 8 }}>{p.name} - {p.location}</div>)}
    </div>
  )
}
