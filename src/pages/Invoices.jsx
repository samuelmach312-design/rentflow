import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../supabaseClient'
import { FileText, Wallet, Clock, CheckCircle2, MessageCircle, Search, Home, User } from 'lucide-react'

export default function Invoices() {
  const [invoices, setInvoices] = useState([])
  const [month, setMonth] = useState(new Date().toISOString().slice(0,7))
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => { load() }, [month])

  async function load() {
    setLoading(true)
    const { data:{ user } } = await supabase.auth.getUser()
    if (!user) { setLoading(false); return }

    const { data, error } = await supabase
      .from('invoices')
      .select('*, tenants(full_name, phone), units(unit_name)')
      .eq('user_id', user.id)
      .eq('month', month)
      .order('created_at', { ascending:false })

    if (error) alert(error.message)
    setInvoices(data || [])
    setLoading(false)
  }

  async function markPaid(inv) {
    if (!confirm(`Mark ${inv.tenants?.full_name || 'tenant'} invoice Ksh ${inv.amount.toLocaleString()} as paid?`)) return
    const { data:{ user } } = await supabase.auth.getUser()

    const { error: payError } = await supabase.from('payments').insert([{
      tenant_id: inv.tenant_id,
      amount: inv.amount,
      month: inv.month,
      method: 'Manual',
      user_id: user.id
    }])
    if (payError) { alert(payError.message); return }

    const { error } = await supabase.from('invoices').update({ status:'paid' }).eq('id', inv.id)
    if (error) alert(error.message)
    else load()
  }

  function whatsappLink(inv) {
    let phone = (inv.tenants?.phone || '').replace(/\D/g,'')
    if (phone.startsWith('0')) phone = '254' + phone.slice(1)
    const msg = `Hi ${inv.tenants?.full_name || ''}, rent ya ${inv.units?.unit_name || 'unit'} ni Ksh ${inv.amount.toLocaleString()}, due ${inv.due_date || ''}. Tafadhali lipa kwa wakati. Asante.`
    return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`
  }

  const filtered = useMemo(() => invoices.filter(inv => {
    const text = `${inv.tenants?.full_name || ''} ${inv.units?.unit_name || ''} ${inv.status || ''}`.toLowerCase()
    return text.includes(search.toLowerCase())
  }), [invoices, search])

  const total = invoices.reduce((s,i)=>s+(i.amount||0),0)
  const paid = invoices.filter(i=>i.status==='paid').reduce((s,i)=>s+(i.amount||0),0)
  const unpaid = total - paid

  const card = {background:'#fff',borderRadius:22,padding:18,boxShadow:'0 10px 30px rgba(15,23,42,0.07)'}
  const input = {padding:'13px 14px',borderRadius:14,border:'1px solid #e2e8f0',background:'#fff',fontSize:15,outline:'none',boxSizing:'border-box'}
  const iconBox = {width:44,height:44,borderRadius:14,background:'#dcfce7',color:'#16a34a',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}

  const stats = [
    {Icon:FileText,label:'Total Billed',value:'Ksh '+total.toLocaleString()},
    {Icon:CheckCircle2,label:'Paid',value:'Ksh '+paid.toLocaleString()},
    {Icon:Clock,label:'Unpaid',value:'Ksh '+unpaid.toLocaleString()},
  ]

  return (
    <div>
      <section style={{borderRadius:28,overflow:'hidden',color:'#fff',padding:'26px 22px',backgroundImage:'linear-gradient(135deg, rgba(2,44,34,0.94), rgba(15,23,42,0.70)), url(https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1600&q=80)',backgroundSize:'cover',backgroundPosition:'center',boxShadow:'0 20px 45px rgba(15,23,42,0.25)'}}>
        <p style={{display:'flex',gap:8,alignItems:'center',color:'#86efac',fontWeight:900,margin:0}}><FileText size={18}/> INVOICES</p>
        <h1 style={{fontSize:32,margin:'10px 0 6px'}}>Rent Invoices</h1>
        <p style={{color:'#d1fae5',margin:0}}>Auto-generated on the 1st. Track paid and unpaid rent.</p>
      </section>

      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))',gap:12,margin:'16px 0'}}>
        {stats.map(({Icon,label,value})=>(
          <div key={label} style={card}>
            <span style={iconBox}><Icon size={20}/></span>
            <h3 style={{margin:'12px 0 2px'}}>{value}</h3>
            <p style={{color:'#64748b',margin:0,fontSize:13}}>{label}</p>
          </div>
        ))}
      </div>

      <div style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:14}}>
        <input style={input} type="month" value={month} onChange={e=>setMonth(e.target.value)} />
        <label style={{...input,flex:'1 1 200px',display:'flex',gap:8,alignItems:'center'}}>
          <Search size={18} color="#94a3b8"/>
          <input style={{border:0,outline:'none',fontSize:15,width:'100%'}} placeholder="Search tenant or unit" value={search} onChange={e=>setSearch(e.target.value)} />
        </label>
      </div>

      {loading && <div style={{...card,textAlign:'center',color:'#94a3b8'}}>Loading invoices...</div>}

      {!loading && filtered.length===0 && (
        <div style={{...card,textAlign:'center',color:'#94a3b8'}}>
          <FileText size={34} style={{margin:'0 auto 10px'}}/>
          <p>No invoices for {month}. Auto-invoices generate on the 1st.</p>
        </div>
      )}

      {filtered.map(inv=>{
        const isPaid = inv.status === 'paid'
        return (
          <div key={inv.id} style={{...card,marginTop:12,display:'flex',justifyContent:'space-between',gap:14,flexWrap:'wrap',alignItems:'center'}}>
            <div style={{display:'flex',gap:13,alignItems:'center'}}>
              <span style={{...iconBox,background:isPaid?'#dcfce7':'#fef3c7',color:isPaid?'#16a34a':'#d97706'}}>
                {isPaid ? <CheckCircle2 size={21}/> : <Clock size={21}/>}
              </span>
              <div>
                <b style={{display:'flex',gap:6,alignItems:'center'}}><User size={15}/> {inv.tenants?.full_name || 'Tenant'}</b>
                <div style={{color:'#64748b',fontSize:13,display:'flex',gap:12,flexWrap:'wrap',marginTop:4}}>
                  <span style={{display:'flex',gap:4,alignItems:'center'}}><Home size={13}/> {inv.units?.unit_name || 'Unit'}</span>
                  <span>Due {inv.due_date || '-'}</span>
                  <span style={{fontWeight:800,color:isPaid?'#16a34a':'#d97706'}}>{isPaid?'PAID':'UNPAID'}</span>
                </div>
              </div>
            </div>

            <div style={{display:'flex',gap:9,alignItems:'center',flexWrap:'wrap'}}>
              <b style={{fontSize:17}}>Ksh {(inv.amount||0).toLocaleString()}</b>
              {!isPaid && (
                <>
                  <a href={whatsappLink(inv)} target="_blank" rel="noreferrer" style={{textDecoration:'none'}}>
                    <button style={{display:'flex',gap:7,alignItems:'center',background:'#22c55e',color:'#fff',border:0,padding:'11px 13px',borderRadius:13,fontWeight:900,cursor:'pointer'}}>
                      <MessageCircle size={17}/> Remind
                    </button>
                  </a>
                  <button onClick={()=>markPaid(inv)} style={{background:'#0f172a',color:'#fff',border:0,padding:'11px 13px',borderRadius:13,fontWeight:900,cursor:'pointer'}}>
                    Mark Paid
                  </button>
                </>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
