import { Link } from 'react-router-dom'
import { Check, CircleDollarSign, Sparkles } from 'lucide-react'

const plans = [
  {name:'Starter', price:'Free', note:'Try RentFlow', features:['Up to 5 units','Tenant and payment records','ManualWhatsApp reminders']},
  {name:'Growth', price:'Ksh 500/month', note:'For most landlords', popular:true, features:['Up to 10 units','Auto-invoices on 1st','1-click WhatsApp reminders','Receipts and reports']},
  {name:'Pro', price:'Ksh 1,000/month', note:'Apartments and agents', features:['Unlimited units','Caretaker access','Auto-invoices and reminders','Priority support']},
]

export default function Pricing() {
  return (
    <div style={{maxWidth:1100,margin:'0 auto',padding:'8px 4px 30px'}}>
      <section style={{borderRadius:28,overflow:'hidden',color:'#fff',padding:'30px 24px',textAlign:'center',backgroundImage:'linear-gradient(135deg, rgba(2,44,34,0.94), rgba(15,23,42,0.72)), url(https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1600&q=80)',backgroundSize:'cover',backgroundPosition:'center',boxShadow:'0 20px 45px rgba(15,23,42,0.25)'}}>
        <p style={{display:'flex',justifyContent:'center',gap:8,alignItems:'center',color:'#86efac',fontWeight:900,margin:0}}><CircleDollarSign size={18}/> PRICING</p>
        <h1 style={{fontSize:36,margin:'12px 0 8px'}}>Simple Pricing</h1>
        <p style={{color:'#d1fae5',margin:0}}>WhatsApp reminders are charged per delivered message, about Ksh 0.52 each.</p>
      </section>

      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(250px,1fr))',gap:18,marginTop:20}}>
        {plans.map(p=>(
          <div key={p.name} style={{position:'relative',border:p.popular?'2px solid #22c55e':'1px solid #e5e7eb',borderRadius:24,padding:24,background:'#fff',boxShadow:p.popular?'0 18px 40px rgba(22,163,74,0.18)':'0 10px 30px rgba(15,23,42,0.07)'}}>
            {p.popular && <span style={{position:'absolute',top:-13,right:18,background:'#16a34a',color:'#fff',padding:'6px 11px',borderRadius:99,fontSize:12,fontWeight:900,display:'flex',gap:5,alignItems:'center'}}><Sparkles size={13}/> POPULAR</span>}
            <h3 style={{margin:'4px 0'}}>{p.name}</h3>
            <h2 style={{margin:'8px 0',fontSize:28}}>{p.price}</h2>
            <p style={{color:'#64748b'}}>{p.note}</p>
            <div style={{margin:'18px 0'}}>
              {p.features.map(f=>(
                <p key={f} style={{display:'flex',gap:9,alignItems:'center',margin:'11px 0'}}>
                  <span style={{width:24,height:24,borderRadius:8,background:'#dcfce7',color:'#16a34a',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}><Check size={15} strokeWidth={3}/></span>
                  {f}
                </p>
              ))}
            </div>
            <Link to="/login" style={{textDecoration:'none'}}>
              <button style={{width:'100%',padding:14,border:0,borderRadius:14,background:p.popular?'linear-gradient(135deg,#16a34a,#22c55e)':'#0f172a',color:'#fff',fontWeight:900,cursor:'pointer'}}>Start</button>
            </Link>
          </div>
        ))}
      </div>
    </div>
  )
}




