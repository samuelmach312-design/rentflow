import { useState } from 'react'
import { supabase } from '../supabaseClient'
import { Crown, Smartphone, Copy, CheckCircle2, MessageCircle, ShieldCheck } from 'lucide-react'

export default function Pay() {
  const [plan, setPlan] = useState('growth')
  const [code, setCode] = useState('')
  const [done, setDone] = useState(false)
  const [saving, setSaving] = useState(false)
  const [copied, setCopied] = useState(false)

  const plans = {
    growth: { name:'Growth', amount:500, units:'Up to 10 units' },
    pro: { name:'Pro', amount:1000, units:'Unlimited units' },
  }

  async function copyTill() {
    await navigator.clipboard.writeText('6880156')
    setCopied(true)
    setTimeout(()=>setCopied(false), 2000)
  }

  async function submit(e) {
    e.preventDefault()
    setSaving(true)
    const { data:{ user } } = await supabase.auth.getUser()
    if (!user) { alert('Please login again'); setSaving(false); return }

    const cleanCode = code.trim().toUpperCase()
    const { data: existing } = await supabase
      .from('subscriptions')
      .select('id')
      .eq('mpesa_code', cleanCode)
      .maybeSingle()

    if (existing) {
      alert('This M-Pesa code has already been submitted')
      setSaving(false)
      return
    }

    const { error } = await supabase.from('subscriptions').insert([{
      user_id: user.id,
      email: user.email,
      plan,
      amount: plans[plan].amount,
      mpesa_code: cleanCode,
      status: 'pending'
    }])

    setSaving(false)
    if (error) alert(error.message)
    else setDone(true)
  }

  const card = {background:'#fff',borderRadius:22,padding:20,marginTop:16,boxShadow:'0 10px 30px rgba(15,23,42,0.07)'}
  const input = {width:'100%',padding:'14px',borderRadius:14,border:'1px solid #e2e8f0',background:'#f8fafc',fontSize:16,outline:'none',boxSizing:'border-box',textTransform:'uppercase'}

  if (done) {
    const msg = `Hi RentFlow, nimepay ${plans[plan].name} Ksh ${plans[plan].amount}. M-Pesa code ${code.trim().toUpperCase()}. Please activate my account.`
    return (
      <div style={{...card,maxWidth:560,margin:'30px auto',textAlign:'center'}}>
        <CheckCircle2 size={52} color="#16a34a" style={{margin:'0 auto 12px'}}/>
        <h1 style={{margin:'0 0 8px'}}>Payment Submitted</h1>
        <p style={{color:'#64748b'}}>Code <b>{code.trim().toUpperCase()}</b> received for {plans[plan].name}. Activation within 1 hour, Mon-Sat 8am-8pm.</p>
        <a href={`https://wa.me/254748440035?text=${encodeURIComponent(msg)}`} target="_blank" rel="noreferrer" style={{textDecoration:'none'}}>
          <button style={{marginTop:14,width:'100%',padding:14,background:'#22c55e',color:'#fff',border:0,borderRadius:14,fontWeight:900,cursor:'pointer',display:'flex',justifyContent:'center',gap:8}}>
            <MessageCircle size={18}/> Confirm on WhatsApp, Faster Activation
          </button>
        </a>
      </div>
    )
  }

  return (
    <div style={{maxWidth:640,margin:'0 auto'}}>
      <section style={{borderRadius:28,overflow:'hidden',color:'#fff',padding:'26px 22px',backgroundImage:'linear-gradient(135deg, rgba(2,44,34,0.94), rgba(15,23,42,0.72)), url(https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1600&q=80)',backgroundSize:'cover',backgroundPosition:'center',boxShadow:'0 20px 45px rgba(15,23,42,0.25)'}}>
        <p style={{display:'flex',gap:8,alignItems:'center',color:'#fde68a',fontWeight:900,margin:0}}><Crown size={18}/> UPGRADE</p>
        <h1 style={{fontSize:32,margin:'10px 0 6px'}}>Upgrade RentFlow</h1>
        <p style={{color:'#d1fae5',margin:0}}>Pay with M-Pesa, submit code, we activate your plan.</p>
      </section>

      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:12,marginTop:16}}>
        {Object.entries(plans).map(([key,p])=>(
          <button key={key} type="button" onClick={()=>setPlan(key)} style={{...card,marginTop:0,textAlign:'left',cursor:'pointer',border:plan===key?'3px solid #16a34a':'3px solid transparent'}}>
            <b style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>{p.name} {plan===key && <CheckCircle2 size={20} color="#16a34a"/>}</b>
            <h2 style={{margin:'10px 0 4px'}}>Ksh {p.amount.toLocaleString()}<span style={{fontSize:14,color:'#64748b'}}>/month</span></h2>
            <p style={{color:'#64748b',margin:0}}>{p.units}</p>
          </button>
        ))}
      </div>

      <div style={{...card,background:'linear-gradient(135deg,#052e22,#0f172a)',color:'#fff',textAlign:'center'}}>
        <p style={{display:'flex',justifyContent:'center',gap:8,alignItems:'center',color:'#86efac',fontWeight:900,margin:0}}><Smartphone size={18}/> M-PESA BUY GOODS TILL</p>
        <h1 style={{fontSize:46,letterSpacing:2,margin:'12px 0 6px'}}>6880156</h1>
        <p style={{color:'#d1fae5',margin:0}}>Pay <b>Ksh {plans[plan].amount.toLocaleString()}</b> for {plans[plan].name}</p>
        <button type="button" onClick={copyTill} style={{marginTop:16,padding:'12px 16px',background:'#22c55e',color:'#fff',border:0,borderRadius:13,fontWeight:900,cursor:'pointer',display:'inline-flex',gap:8,alignItems:'center'}}>
          <Copy size={17}/> {copied ? 'Till Copied' : 'Copy Till Number'}
        </button>
      </div>

      <form onSubmit={submit} style={card}>
        <h3 style={{marginTop:0,display:'flex',gap:9,alignItems:'center'}}><ShieldCheck size={20} color="#16a34a"/> Submit M-Pesa Code</h3>
        <p style={{color:'#64748b',fontSize:14}}>After paying, paste the confirmation code from M-Pesa SMS, e.g. QK12ABC345</p>
        <input style={input} placeholder="Enter M-Pesa Code" value={code} onChange={e=>setCode(e.target.value)} required minLength={6} />
        <button disabled={saving} style={{marginTop:14,width:'100%',padding:15,background:'linear-gradient(135deg,#16a34a,#22c55e)',color:'#fff',border:0,borderRadius:14,fontWeight:900,cursor:'pointer'}}>
          {saving ? 'Submitting...' : `I Have Paid Ksh ${plans[plan].amount.toLocaleString()} - Submit Code`}
        </button>
        <p style={{color:'#94a3b8',fontSize:13,textAlign:'center'}}>Activation within 1 hour, Mon-Sat 8am-8pm. Support WhatsApp 0748 440 035</p>
      </form>
    </div>
  )
}
