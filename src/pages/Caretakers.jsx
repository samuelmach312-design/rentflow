import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { UserCog, Plus, Trash2, MessageCircle, Building2, Mail, Phone, ShieldCheck } from 'lucide-react'

export default function Caretakers() {
  const [list, setList] = useState([])
  const [props, setProps] = useState([])
  const [form, setForm] = useState({ caretaker_name:'', caretaker_phone:'', caretaker_email:'', property_id:'' })
  const [saving, setSaving] = useState(false)

  async function load() {
    const { data:{ user } } = await supabase.auth.getUser()
    if (!user) return
    const { data:c } = await supabase.from('caretakers').select('*, properties(name)').eq('landlord_id', user.id).order('created_at',{ascending:false})
    const { data:p } = await supabase.from('properties').select('*').eq('user_id', user.id)
    setList(c || []); setProps(p || [])
  }
  useEffect(() => { load() }, [])

  async function add(e) {
    e.preventDefault()
    setSaving(true)
    const { data:{ user } } = await supabase.auth.getUser()
    if (!user) { alert('Please login again'); setSaving(false); return }

    const payload = { ...form, property_id: form.property_id || null, landlord_id: user.id }
    const { error } = await supabase.from('caretakers').insert([payload])
    setSaving(false)
    if (error) { alert(error.message); return }

    alert('Caretaker added! Tell them to sign up on RentFlow with email: ' + form.caretaker_email)
    setForm({ caretaker_name:'', caretaker_phone:'', caretaker_email:'', property_id:'' })
    load()
  }

  async function del(id, name) {
    if (!confirm(`Remove caretaker ${name}?`)) return
    const { error } = await supabase.from('caretakers').delete().eq('id', id)
    if (error) alert(error.message)
    else load()
  }

  function inviteLink(c) {
    let phone = (c.caretaker_phone || '').replace(/\D/g,'')
    if (phone.startsWith('0')) phone = '254' + phone.slice(1)
    const msg = `Hi ${c.caretaker_name}, nimekuongeza kama caretaker wangu kwa RentFlow. Sign up hapa https://rentflow-two-ruddy.vercel.app/ ukitumia email ${c.caretaker_email}`
    return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`
  }

  const input = {flex:'1 1 200px',padding:'13px 14px',borderRadius:14,border:'1px solid #e2e8f0',background:'#f8fafc',fontSize:15,outline:'none',boxSizing:'border-box'}
  const card = {background:'#fff',borderRadius:22,padding:20,marginTop:16,boxShadow:'0 10px 30px rgba(15,23,42,0.07)'}
  const iconBox = {width:46,height:46,borderRadius:15,background:'#dcfce7',color:'#16a34a',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}

  return (
    <div>
      <section style={{borderRadius:28,overflow:'hidden',color:'#fff',padding:'26px 22px',backgroundImage:'linear-gradient(135deg, rgba(2,44,34,0.94), rgba(15,23,42,0.70)), url(https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1600&q=80)',backgroundSize:'cover',backgroundPosition:'center',boxShadow:'0 20px 45px rgba(15,23,42,0.25)'}}>
        <p style={{display:'flex',gap:8,alignItems:'center',color:'#86efac',fontWeight:900,margin:0}}><UserCog size={18}/> CARETAKERS</p>
        <h1 style={{fontSize:32,margin:'10px 0 6px'}}>Your Caretakers</h1>
        <p style={{color:'#d1fae5',margin:0}}>{list.length} caretakers helping manage your properties</p>
      </section>

      <div style={{...card,display:'flex',gap:13,alignItems:'center'}}>
        <span style={iconBox}><ShieldCheck size={21}/></span>
        <p style={{margin:0,color:'#475569'}}>Caretakers can collect rent and send reminders, but cannot see your total money or delete tenants.</p>
      </div>

      <form onSubmit={add} style={card}>
        <h3 style={{marginTop:0,display:'flex',gap:10,alignItems:'center'}}><span style={iconBox}><Plus size={21}/></span> Add Caretaker</h3>
        <div style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:16}}>
          <input style={input} placeholder="Caretaker Name" value={form.caretaker_name} onChange={e=>setForm({...form,caretaker_name:e.target.value})} required />
          <input style={input} placeholder="Phone 0712345678" value={form.caretaker_phone} onChange={e=>setForm({...form,caretaker_phone:e.target.value})} required />
          <input style={input} type="email" placeholder="Email for login" value={form.caretaker_email} onChange={e=>setForm({...form,caretaker_email:e.target.value})} required />
          <select style={input} value={form.property_id} onChange={e=>setForm({...form,property_id:e.target.value})}>
            <option value="">All Properties</option>
            {props.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button disabled={saving} style={{display:'flex',alignItems:'center',gap:8,background:'linear-gradient(135deg,#16a34a,#22c55e)',color:'#fff',border:0,padding:'13px 18px',borderRadius:14,fontWeight:900,cursor:'pointer'}}>
            <Plus size={18}/> {saving?'Adding...':'Add Caretaker'}
          </button>
        </div>
      </form>

      <h3 style={{margin:'24px 0 6px'}}>My Caretakers ({list.length})</h3>
      {list.length===0 && (
        <div style={{...card,textAlign:'center',color:'#94a3b8'}}>
          <UserCog size={34} style={{margin:'0 auto 10px'}}/>
          <p>No caretakers yet. Add one above if someone helps you collect rent.</p>
        </div>
      )}

      {list.map(c=>(
        <div key={c.id} style={{...card,marginTop:12,padding:16,display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap'}}>
          <div style={{display:'flex',gap:13,alignItems:'center'}}>
            <span style={{...iconBox,borderRadius:'50%',fontWeight:900,fontSize:18}}>{(c.caretaker_name||'C').slice(0,1).toUpperCase()}</span>
            <div>
              <b style={{fontSize:16}}>{c.caretaker_name}</b>
              <div style={{color:'#64748b',fontSize:13,display:'flex',gap:12,flexWrap:'wrap',marginTop:4}}>
                <span style={{display:'flex',gap:4,alignItems:'center'}}><Phone size={13}/> {c.caretaker_phone}</span>
                <span style={{display:'flex',gap:4,alignItems:'center'}}><Mail size={13}/> {c.caretaker_email}</span>
                <span style={{display:'flex',gap:4,alignItems:'center'}}><Building2 size={13}/> {c.properties?.name || 'All Properties'}</span>
              </div>
            </div>
          </div>
          <div style={{display:'flex',gap:9,flexWrap:'wrap'}}>
            <a href={inviteLink(c)} target="_blank" rel="noreferrer" style={{textDecoration:'none'}}>
              <button style={{display:'flex',alignItems:'center',gap:7,background:'#22c55e',color:'#fff',border:0,padding:'11px 13px',borderRadius:13,fontWeight:900,cursor:'pointer'}}>
                <MessageCircle size={17}/> Invite
              </button>
            </a>
            <button onClick={()=>del(c.id,c.caretaker_name)} style={{display:'flex',alignItems:'center',gap:7,background:'#fef2f2',color:'#dc2626',border:'1px solid #fecaca',padding:'11px 13px',borderRadius:13,fontWeight:800,cursor:'pointer'}}>
              <Trash2 size={17}/> Remove
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
