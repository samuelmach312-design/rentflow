import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { Wallet, Smartphone, AlertTriangle, CheckCircle2, MessageCircle, ReceiptText, Printer, X, TrendingUp } from 'lucide-react'

export default function Payments() {
  const [tenants, setTenants] = useState([])
  const [payments, setPayments] = useState([])
  const [form, setForm] = useState({ tenant_id: '', amount: '', month: new Date().toISOString().slice(0, 7), mpesa_code: '' })
  const [receipt, setReceipt] = useState(null)

  async function load() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data: t } = await supabase.from('tenants').select('*, units(unit_name, rent_amount)').eq('user_id', user.id)
    const { data: p } = await supabase.from('payments').select('*, tenants(full_name, phone, units(unit_name, rent_amount))').eq('user_id', user.id).order('created_at', { ascending: false })
    setTenants(t || []); setPayments(p || [])
  }
  useEffect(() => { load() }, [])

  async function add(e) {
    e.preventDefault()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { alert('Please login again'); return }

    const { error } = await supabase.from('payments').insert([{
      tenant_id: form.tenant_id,
      amount: parseInt(form.amount),
      month: form.month,
      mpesa_code: form.mpesa_code,
      method: form.mpesa_code ? 'M-Pesa' : 'Cash',
      user_id: user.id
    }])
    if (error) { alert(error.message); return }

    // Sync invoice status
    const { data: invoice } = await supabase
      .from('invoices')
      .select('*')
      .eq('tenant_id', form.tenant_id)
      .eq('month', form.month)
      .eq('user_id', user.id)
      .maybeSingle()

    if (invoice) {
      const { data: pays } = await supabase
        .from('payments')
        .select('amount')
        .eq('tenant_id', form.tenant_id)
        .eq('month', form.month)
        .eq('user_id', user.id)

      const totalPaid = (pays || []).reduce((s,x)=>s+(x.amount||0),0)
      const status = totalPaid >= invoice.amount ? 'paid' : 'partial'
      await supabase.from('invoices').update({ status }).eq('id', invoice.id)
    }

    setForm({ ...form, amount: '', mpesa_code: '' })
    load()
  }

  const currentMonth = new Date().toISOString().slice(0, 7)
  const paidThisMonthIds = new Set(payments.filter(p => p.month === currentMonth).map(p => p.tenant_id))
  const arrears = tenants.filter(t => !paidThisMonthIds.has(t.id))
  const collected = payments.filter(p => p.month === currentMonth).reduce((s,p)=>s+(p.amount||0),0)

  function receiptText(p) {
    return `RENT RECEIPT - RentFlow\nTenant: ${p.tenants?.full_name}\nUnit: ${p.tenants?.units?.unit_name}\nMonth: ${p.month}\nAmount: Ksh ${p.amount}\nM-Pesa Code: ${p.mpesa_code || 'Cash'}\nDate: ${new Date(p.created_at).toLocaleDateString()}\nThank you for your payment!`
  }
  function waNumber(phone) {
    const n = (phone || '').replace(/[^0-9]/g, '')
    return n.startsWith('254') ? n : '254' + n.replace(/^0/, '')
  }
  function sendReceiptWhatsApp(p) {
    window.open(`https://wa.me/${waNumber(p.tenants?.phone)}?text=${encodeURIComponent(receiptText(p))}`, '_blank')
  }

  const input = {flex:'1 1 170px',padding:'13px 14px',borderRadius:14,border:'1px solid #e2e8f0',background:'#f8fafc',fontSize:15,outline:'none',boxSizing:'border-box'}
  const card = {background:'#fff',borderRadius:22,padding:20,marginTop:16,boxShadow:'0 10px 30px rgba(15,23,42,0.07)'}
  const greenBtn = {display:'flex',alignItems:'center',gap:8,background:'linear-gradient(135deg,#16a34a,#22c55e)',color:'#fff',border:0,padding:'12px 16px',borderRadius:14,fontWeight:800,cursor:'pointer'}
  const darkBtn = {display:'flex',alignItems:'center',gap:8,background:'#0f172a',color:'#fff',border:0,padding:'11px 14px',borderRadius:13,fontWeight:800,cursor:'pointer'}

  return (
    <div>
      <section style={{borderRadius:28,overflow:'hidden',color:'#fff',padding:'26px 22px',backgroundImage:'linear-gradient(135deg, rgba(2,44,34,0.94), rgba(15,23,42,0.72)), url(https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1600&q=80)',backgroundSize:'cover',backgroundPosition:'center',boxShadow:'0 20px 45px rgba(15,23,42,0.25)'}}>
        <p style={{display:'flex',gap:8,alignItems:'center',color:'#86efac',fontWeight:800,margin:0}}><Wallet size={18}/> PAYMENTS</p>
        <h1 style={{fontSize:32,margin:'10px 0 6px'}}>Record Payment</h1>
        <p style={{color:'#d1fae5',margin:0,display:'flex',gap:7,alignItems:'center'}}><TrendingUp size={16}/> Ksh {collected.toLocaleString()} collected in {currentMonth}</p>
      </section>

      <form onSubmit={add} style={{...card,display:'flex',gap:10,flexWrap:'wrap'}}>
        <select style={input} value={form.tenant_id} onChange={e=>setForm({...form,tenant_id:e.target.value})} required>
          <option value="">Select Tenant</option>
          {tenants.map(t=><option key={t.id} value={t.id}>{t.full_name} - {t.units?.unit_name} - Ksh {t.units?.rent_amount}</option>)}
        </select>
        <input style={input} placeholder="Amount" type="number" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} required />
        <input style={input} type="month" value={form.month} onChange={e=>setForm({...form,month:e.target.value})} required />
        <input style={input} placeholder="M-Pesa Code" value={form.mpesa_code} onChange={e=>setForm({...form,mpesa_code:e.target.value.toUpperCase()})} />
        <button style={greenBtn}><Smartphone size={18}/> Save Payment</button>
      </form>

      <div style={{background:'#fff7ed',border:'1px solid #fed7aa',padding:20,borderRadius:22,marginTop:16}}>
        <h3 style={{color:'#c2410c',display:'flex',gap:9,alignItems:'center',margin:0}}><AlertTriangle size={20}/> Arrears - {currentMonth} - {arrears.length} tenants</h3>
        {arrears.length===0 ? (
          <p style={{marginTop:12,color:'#166534',display:'flex',gap:8,alignItems:'center',fontWeight:700}}><CheckCircle2 size={18}/> All tenants have paid</p>
        ) : arrears.map(t=>(
          <div key={t.id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:10,flexWrap:'wrap',marginTop:10,background:'#fff',padding:14,borderRadius:16}}>
            <span><b>{t.full_name}</b><div style={{color:'#64748b',fontSize:13}}>Unit {t.units?.unit_name} - Owes Ksh {((t.units?.rent_amount||0) - (paidByTenant[t.id]||0)).toLocaleString()}</div></span>
            <a href={`https://wa.me/${waNumber(t.phone)}?text=${encodeURIComponent(`Hi ${t.full_name}, your rent for ${currentMonth} of Ksh ${t.units?.rent_amount} is still pending. Please pay via M-Pesa. Thank you!`)}`} target="_blank" rel="noreferrer" style={{textDecoration:'none'}}>
              <button style={{...greenBtn,padding:'10px 13px'}}><MessageCircle size={16}/> Remind</button>
            </a>
          </div>
        ))}
      </div>

      <h3 style={{margin:'24px 0 6px'}}>Recent Payments</h3>
      {payments.length===0 && <div style={{...card,textAlign:'center',color:'#94a3b8'}}>No payments recorded yet.</div>}
      {payments.map(p=>(
        <div key={p.id} style={{...card,marginTop:10,padding:16,display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:12}}>
          <div style={{display:'flex',gap:12,alignItems:'center'}}>
            <div style={{width:46,height:46,borderRadius:15,background:'#dcfce7',color:'#16a34a',display:'flex',alignItems:'center',justifyContent:'center'}}><ReceiptText size={22}/></div>
            <div><b>{p.tenants?.full_name}</b><div style={{color:'#64748b',fontSize:13}}>Ksh {(p.amount||0).toLocaleString()} - {p.month} - {p.mpesa_code || 'Cash'}</div></div>
          </div>
          <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
            <button onClick={()=>setReceipt(p)} style={darkBtn}><ReceiptText size={16}/> Receipt</button>
            <button onClick={()=>sendReceiptWhatsApp(p)} style={{...greenBtn,padding:'11px 14px'}}><MessageCircle size={16}/> WhatsApp</button>
          </div>
        </div>
      ))}

      {receipt && (
        <div style={{position:'fixed',inset:0,background:'rgba(2,6,23,0.62)',backdropFilter:'blur(6px)',display:'flex',alignItems:'center',justifyContent:'center',padding:20,zIndex:200}} onClick={()=>setReceipt(null)}>
          <div style={{background:'#fff',padding:28,borderRadius:24,maxWidth:420,width:'100%',boxShadow:'0 24px 60px rgba(0,0,0,0.3)'}} onClick={e=>e.stopPropagation()}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'start'}}>
              <div><h2 style={{margin:0}}>RentFlow</h2><p style={{color:'#16a34a',fontSize:12,fontWeight:900,letterSpacing:2,margin:'4px 0 0'}}>RENT RECEIPT</p></div>
              <button onClick={()=>setReceipt(null)} style={{background:'#f1f5f9',border:0,width:36,height:36,borderRadius:11,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}><X size={18}/></button>
            </div>
            <hr style={{margin:'16px 0',borderColor:'#e2e8f0'}} />
            <p><b>Tenant:</b> {receipt.tenants?.full_name}</p>
            <p><b>Unit:</b> {receipt.tenants?.units?.unit_name}</p>
            <p><b>Month:</b> {receipt.month}</p>
            <p><b>Amount:</b> <span style={{color:'#16a34a',fontWeight:900}}>Ksh {(receipt.amount||0).toLocaleString()}</span></p>
            <p><b>M-Pesa Code:</b> {receipt.mpesa_code || 'Cash'}</p>
            <p><b>Date:</b> {new Date(receipt.created_at).toLocaleDateString()}</p>
            <hr style={{margin:'16px 0',borderColor:'#e2e8f0'}} />
            <p style={{textAlign:'center',fontSize:13,color:'#64748b'}}>Thank you for your payment!</p>
            <div style={{display:'flex',gap:10,marginTop:16,flexWrap:'wrap'}}>
              <button onClick={()=>sendReceiptWhatsApp(receipt)} style={{...greenBtn,flex:1,justifyContent:'center'}}><MessageCircle size={17}/> WhatsApp</button>
              <button onClick={()=>window.print()} style={{...darkBtn,flex:1,justifyContent:'center'}}><Printer size={17}/> Print</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

