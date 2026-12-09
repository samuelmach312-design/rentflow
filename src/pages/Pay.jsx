import { useState } from 'react'
import { supabase } from '../supabaseClient'
export default function Pay() {
  const [plan, setPlan] = useState('starter')
  const [code, setCode] = useState('')
  const [done, setDone] = useState(false)
  const amounts = { starter: 999, growth: 1999, pro: 3999 }
  async function submit(e) {
    e.preventDefault()
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('subscriptions').insert([{ user_id: user.id, email: user.email, plan, amount: amounts[plan], mpesa_code: code, status: 'pending' }])
    setDone(true)
  }
  if (done) return <div className="card" style={{ maxWidth: 500, margin: '40px auto', textAlign: 'center' }}><h1>Payment Submitted!</h1><p>Code {code} received. We will activate within 1 hour.</p></div>
  return (
    <div style={{ maxWidth: 550, margin: '0 auto' }}>
      <h1>Upgrade to Pro</h1>
      <div className="card" style={{ margin: '20px 0', background: '#0f172a', color: 'white' }}>
        <p>M-PESA BUY GOODS TILL</p>
        <h1 style={{ fontSize: 42 }}>6880156</h1>
        <p>Pay Ksh {amounts[plan]} to this Till</p>
      </div>
      <div className="card">
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <select value={plan} onChange={e => setPlan(e.target.value)}>
            <option value="starter">Starter - Ksh 999 - 10 units</option>
            <option value="growth">Growth - Ksh 1999 - 30 units</option>
            <option value="pro">Pro - Ksh 3999 - Unlimited</option>
          </select>
          <input placeholder="Enter M-Pesa Code" value={code} onChange={e => setCode(e.target.value)} required />
          <button style={{ padding: 14, background: '#4f46e5', color: 'white', borderRadius: 10 }}>I Have Paid - Submit Code</button>
        </form>
      </div>
    </div>
  )
}