import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { Users, Building2, DoorOpen, UserPlus, MessageCircle, Trash2, X, Phone, Home, Pencil } from 'lucide-react'

export default function Tenants() {
  const [properties, setProperties] = useState([])
  const [units, setUnits] = useState([])
  const [tenants, setTenants] = useState([])
  const [unitForm, setUnitForm] = useState({ property_id: '', unit_name: '', rent_amount: '' })
  const [tenantForm, setTenantForm] = useState({ full_name: '', phone: '', unit_id: '' })
  const [editingId, setEditingId] = useState(null)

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
    if (!user) { alert('Please login again'); return }

    if (editingId) {
      const { error } = await supabase.from('tenants').update(tenantForm).eq('id', editingId).eq('user_id', user.id)
      if (error) { alert(error.message); return }
      setEditingId(null)
    } else {
      const { error } = await supabase.from('tenants').insert([{ ...tenantForm, user_id: user.id }])
      if (error) { alert(error.message); return }
    }
    setTenantForm({ full_name: '', phone: '', unit_id: '' })
    load()
  }

  function editTenant(t) {
    setEditingId(t.id)
    setTenantForm({ full_name: t.full_name || '', phone: t.phone || '', unit_id: t.unit_id || '' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  async function deleteTenant(id, name) {
    if (!confirm(`Delete ${name} and all their payment history? This cannot be undone.`)) return
    await supabase.from('payments').delete().eq('tenant_id', id)
    await supabase.from('invoices').delete().eq('tenant_id', id)
    const { error } = await supabase.from('tenants').delete().eq('id', id)
    if (error) alert(error.message); else alert(`${name} deleted successfully`)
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

  const occupiedUnitIds = new Set(tenants.filter(t=>t.id!==editingId).map(t=>t.unit_id))
  const vacantUnits = units.filter(u=>!occupiedUnitIds.has(u.id))
  const input = {flex:'1 1 180px',padding:'13px 14px',borderRadius:14,border:'1px solid #e2e8f0',background:'#f8fafc',fontSize:15,outline:'none',boxSizing:'border-box'}
  const btn = {display:'flex',alignItems:'center',gap:8,background:'linear-gradient(135deg,#16a34a,#22c55e)',color:'#fff',border:0,padding:'13px 18px',borderRadius:14,fontWeight:800,cursor:'pointer'}
  const card = {background:'#fff',borderRadius:22,padding:20,marginTop:16,boxShadow:'0 10px 30px rgba(15,23,42,0.07)'}
  const head = {display:'flex',alignItems:'center',gap:12,margin:0}
  const iconBox = {width:42,height:42,borderRadius:13,background:'#dcfce7',color:'#16a34a',display:'flex',alignItems:'center',justifyContent:'center'}

  return (
    <div>
      <section style={{borderRadius:28,overflow:'hidden',color:'#fff',padding:'26px 22px',backgroundImage:'linear-gradient(135deg, rgba(2,44,34,0.93), rgba(15,23,42,0.70)), url(https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1600&q=80)',backgroundSize:'cover',backgroundPosition:'center',boxShadow:'0 20px 45px rgba(15,23,42,0.25)'}}>
        <p style={{display:'flex',gap:8,alignItems:'center',color:'#86efac',fontWeight:800,margin:0}}><Users size={18}/> CLIENTS</p>
        <h1 style={{fontSize:32,margin:'10px 0 6px'}}>Tenants & Units</h1>
        <p style={{color:'#d1fae5',margin:0}}>{tenants.length} tenants - {units.length} units - {properties.length} properties</p>
      </section>

      <div style={card}>
        <h3 style={head}><span style={iconBox}><DoorOpen size={21}/></span> 1. Add Unit First</h3>
        <form onSubmit={addUnit} style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:16}}>
          <select style={input} value={unitForm.property_id} onChange={e=>setUnitForm({...unitForm,property_id:e.target.value})} required>
            <option value="">Select Property</option>
            {properties.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <input style={input} placeholder="Unit e.g. A1" value={unitForm.unit_name} onChange={e=>setUnitForm({...unitForm,unit_name:e.target.value})} required />
          <input style={input} placeholder="Rent e.g. 5000" type="number" value={unitForm.rent_amount} onChange={e=>setUnitForm({...unitForm,rent_amount:e.target.value})} required />
          <button style={btn}><DoorOpen size={18}/> Add Unit</button>
        </form>
        <div style={{display:'flex',flexWrap:'wrap',gap:8,marginTop:14}}>
          {units.map(u=>(
            <span key={u.id} style={{display:'flex',alignItems:'center',gap:7,background:'#f0fdf4',border:'1px solid #bbf7d0',color:'#166534',padding:'8px 11px',borderRadius:99,fontSize:13,fontWeight:700}}>
              <Home size={14}/> {u.properties?.name} - {u.unit_name} - Ksh {(u.rent_amount||0).toLocaleString()} - {tenants.find(t=>t.unit_id===u.id) ? 'Occupied' : 'Vacant'}
              <button type="button" onClick={()=>deleteUnit(u.id,u.unit_name)} style={{background:'none',border:0,color:'#dc2626',cursor:'pointer',display:'flex',padding:0}}><X size={15}/></button>
            </span>
          ))}
        </div>
      </div>

      <div style={card}>
        <h3 style={head}><span style={iconBox}><UserPlus size={21}/></span> {editingId ? 'Edit Tenant' : '2. Add Tenant'}</h3>
        <form onSubmit={addTenant} style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:16}}>
          <input style={input} placeholder="Full Name" value={tenantForm.full_name} onChange={e=>setTenantForm({...tenantForm,full_name:e.target.value})} required />
          <input style={input} placeholder="Phone 0712345678" value={tenantForm.phone} onChange={e=>setTenantForm({...tenantForm,phone:e.target.value})} required />
          <select style={input} value={tenantForm.unit_id} onChange={e=>setTenantForm({...tenantForm,unit_id:e.target.value})} required>
            <option value="">Select Unit</option>
            {vacantUnits.map(u=><option key={u.id} value={u.id}>{u.properties?.name} - {u.unit_name} - Ksh {u.rent_amount} - Vacant</option>)}
          </select>
          <button style={btn}><UserPlus size={18}/> {editingId ? 'Save Changes' : 'Add Tenant'}</button>
        </form>
      </div>

      <h3 style={{margin:'24px 0 12px'}}>All Tenants ({tenants.length})</h3>
      {tenants.length===0 && <div style={{...card,textAlign:'center',color:'#94a3b8'}}>No tenants yet. Add your first tenant above.</div>}
      {tenants.map(t=>(
        <div key={t.id} style={{...card,marginTop:10,padding:16,display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap'}}>
          <div style={{display:'flex',gap:12,alignItems:'center'}}>
            <div style={{width:46,height:46,borderRadius:15,background:'linear-gradient(135deg,#16a34a,#0f766e)',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:900}}>{(t.full_name||'?').slice(0,1).toUpperCase()}</div>
            <div>
              <b>{t.full_name}</b>
              <div style={{color:'#64748b',fontSize:13,display:'flex',gap:5,alignItems:'center',flexWrap:'wrap'}}><Building2 size={13}/> {t.units?.properties?.name} - Unit {t.units?.unit_name} - Ksh {(t.units?.rent_amount||0).toLocaleString()} <Phone size={13}/> {t.phone}</div>
            </div>
          </div>
          <div style={{display:'flex',gap:8}}>
            <button onClick={()=>editTenant(t)} style={{display:'flex',alignItems:'center',gap:7,background:'#0f172a',color:'#fff',border:0,padding:'11px 14px',borderRadius:14,fontWeight:800,cursor:'pointer'}}><Pencil size={16}/> Edit</button>
            <a href={waLink(t)} target="_blank" rel="noreferrer" style={{textDecoration:'none'}}><button style={{...btn,padding:'11px 14px'}}><MessageCircle size={17}/> WhatsApp</button></a>
            <button onClick={()=>deleteTenant(t.id,t.full_name)} style={{display:'flex',alignItems:'center',gap:7,background:'#fef2f2',color:'#dc2626',border:'1px solid #fecaca',padding:'11px 14px',borderRadius:14,fontWeight:800,cursor:'pointer'}}><Trash2 size={17}/> Delete</button>
          </div>
        </div>
      ))}
    </div>
  )
}

