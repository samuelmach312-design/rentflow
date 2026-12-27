import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { Building2, MapPin, Plus, Trash2, DoorOpen, Home } from 'lucide-react'

export default function Properties() {
  const [properties, setProperties] = useState([])
  const [form, setForm] = useState({ name: '', location: '' })

  async function load() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase
      .from('properties')
      .select('*, units(id)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    setProperties(data || [])
  }
  useEffect(() => { load() }, [])

  async function add(e) {
    e.preventDefault()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { alert('Please login again'); return }
    const { error } = await supabase.from('properties').insert([{ ...form, user_id: user.id }])
    if (error) alert(error.message)
    else { setForm({ name: '', location: '' }); load() }
  }

  async function deleteProperty(id, name) {
    if (!confirm(`Delete property "${name}" and ALL its units, tenants and payments? This cannot be undone.`)) return
    const { data: units } = await supabase.from('units').select('id').eq('property_id', id)
    const unitIds = (units || []).map(u => u.id)
    let tenantIds = []
    if (unitIds.length > 0) {
      const { data: tenants } = await supabase.from('tenants').select('id').in('unit_id', unitIds)
      tenantIds = (tenants || []).map(t => t.id)
    }
    if (tenantIds.length > 0) {
      await supabase.from('payments').delete().in('tenant_id', tenantIds)
      await supabase.from('invoices').delete().in('tenant_id', tenantIds)
    }
    if (unitIds.length > 0) await supabase.from('tenants').delete().in('unit_id', unitIds)
    await supabase.from('units').delete().eq('property_id', id)
    const { error } = await supabase.from('properties').delete().eq('id', id)
    if (error) alert(error.message)
    else alert(`Property "${name}" deleted successfully`)
    load()
  }

  const input = {flex:'1 1 200px',padding:'13px 14px',borderRadius:14,border:'1px solid #e2e8f0',background:'#f8fafc',fontSize:15,outline:'none',boxSizing:'border-box'}
  const card = {background:'#fff',borderRadius:22,padding:20,marginTop:16,boxShadow:'0 10px 30px rgba(15,23,42,0.07)'}
  const iconBox = {width:46,height:46,borderRadius:15,background:'#dcfce7',color:'#16a34a',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}

  return (
    <div>
      <section style={{borderRadius:28,overflow:'hidden',color:'#fff',padding:'26px 22px',backgroundImage:'linear-gradient(135deg, rgba(2,44,34,0.94), rgba(15,23,42,0.70)), url(https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1600&q=80)',backgroundSize:'cover',backgroundPosition:'center',boxShadow:'0 20px 45px rgba(15,23,42,0.25)'}}>
        <p style={{display:'flex',gap:8,alignItems:'center',color:'#86efac',fontWeight:900,margin:0}}><Building2 size={18}/> PROPERTIES</p>
        <h1 style={{fontSize:32,margin:'10px 0 6px'}}>Your Properties</h1>
        <p style={{color:'#d1fae5',margin:0}}>{properties.length} plots / buildings under management</p>
      </section>

      <div style={card}>
        <h3 style={{marginTop:0,display:'flex',gap:10,alignItems:'center'}}><span style={iconBox}><Plus size={21}/></span> Add Property</h3>
        <form onSubmit={add} style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:16}}>
          <input style={input} placeholder="Property Name e.g. Kangema Plot" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required />
          <input style={input} placeholder="Location e.g. Kangema" value={form.location} onChange={e=>setForm({...form,location:e.target.value})} required />
          <button style={{display:'flex',alignItems:'center',gap:8,background:'linear-gradient(135deg,#16a34a,#22c55e)',color:'#fff',border:0,padding:'13px 18px',borderRadius:14,fontWeight:900,cursor:'pointer'}}><Plus size={18}/> Add Property</button>
        </form>
      </div>

      <h3 style={{margin:'24px 0 6px'}}>All Properties ({properties.length})</h3>
      {properties.length===0 && (
        <div style={{...card,textAlign:'center',color:'#94a3b8'}}>
          <Home size={34} style={{margin:'0 auto 10px'}}/>
          <p>No properties yet. Add your first property above.</p>
        </div>
      )}

      {properties.map(p=>(
        <div key={p.id} style={{...card,marginTop:12,padding:16,display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap'}}>
          <div style={{display:'flex',gap:13,alignItems:'center'}}>
            <span style={iconBox}><Building2 size={22}/></span>
            <div>
              <b style={{fontSize:16}}>{p.name}</b>
              <div style={{color:'#64748b',fontSize:13,display:'flex',gap:12,flexWrap:'wrap',marginTop:3}}>
                <span style={{display:'flex',gap:4,alignItems:'center'}}><MapPin size={13}/> {p.location}</span>
                <span style={{display:'flex',gap:4,alignItems:'center'}}><DoorOpen size={13}/> {p.units?.length || 0} units</span>
              </div>
            </div>
          </div>
          <button onClick={()=>deleteProperty(p.id,p.name)} style={{display:'flex',alignItems:'center',gap:7,background:'#fef2f2',color:'#dc2626',border:'1px solid #fecaca',padding:'11px 14px',borderRadius:14,fontWeight:800,cursor:'pointer'}}>
            <Trash2 size={17}/> Delete
          </button>
        </div>
      ))}
    </div>
  )
}
