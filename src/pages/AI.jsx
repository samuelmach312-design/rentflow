import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
export default function AI() {
  const [tenants, setTenants] = useState([])
  const [payments, setPayments] = useState([])
  const [question, setQuestion] = useState('')
  const [chat, setChat] = useState([{ role: 'ai', text: 'Sasa! Mimi ni RentFlow AI 🤖 Uliza chochote kuhusu nyumba zako - kwa English, Kiswahili, ama Sheng. Eg: "Nime-collect rent ngapi hii mwezi?" / "Who has not paid rent?"' }])
  const [loading, setLoading] = useState(false)
  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: t } = await supabase.from('tenants').select('*').eq('user_id', user.id)
      const { data: p } = await supabase.from('payments').select('*').eq('user_id', user.id)
      setTenants(t || []); setPayments(p || [])
    }
    load()
  }, [])
  async function ask(e) {
    e.preventDefault()
    if (!question.trim()) return
    const userQ = question
    setChat(prev => [...prev, { role: 'user', text: userQ }])
    setQuestion('')
    setLoading(true)
    try {
      const today = new Date().toISOString().slice(0, 10)
      const month = today.slice(0, 7)
      const monthPayments = (payments || []).filter(p => new Date(p.created_at).toISOString().slice(0, 7) === month)
      const monthCollected = monthPayments.reduce((s, p) => s + (p.amount || 0), 0)
      const totalCollected = (payments || []).reduce((s, p) => s + (p.amount || 0), 0)
      const summary = `RentFlow data: Today ${today}, This month ${month} collected Ksh ${monthCollected} from ${monthPayments.length} payments, Total collected Ksh ${totalCollected}, Total tenants ${tenants.length}, Tenants: ${JSON.stringify((tenants || []).slice(0, 20).map(t => ({ name: t.full_name || t.name, house: t.house_number || t.unit, rent: t.rent_amount || t.monthly_rent, phone: t.phone })) )}, Recent payments: ${JSON.stringify((payments || []).slice(0, 10).map(p => ({ amount: p.amount, date: p.created_at, tenant: p.tenant_name })))}`
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY
      if (!apiKey) {
        setChat(prev => [...prev, { role: 'ai', text: `Hii mwezi ume-collect Ksh ${monthCollected.toLocaleString()}, total Ksh ${totalCollected.toLocaleString()}. Add Gemini key in .env` }])
        setLoading(false)
        return
      }
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: `You are RentFlow AI, friendly landlord assistant for Kenyan landlords.

LANGUAGE RULE - VERY IMPORTANT:
- If user writes in Kiswahili, answer in Kiswahili.
- If user writes in Sheng (e.g. "nime-collect", "maze"), answer in Sheng.
- If user writes in English, answer in English.
- If user mixes, answer in same mix.

Keep answers short, fun, helpful, with real numbers from data below.
Use this real rent data: ${summary}

User question: ${userQ}` }] }] })
      })
      const data = await res.json()
      const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text || `DEBUG Error: ${JSON.stringify(data?.error || data).slice(0, 400)}`
      setChat(prev => [...prev, { role: 'ai', text: aiText }])
    } catch (err) {
      setChat(prev => [...prev, { role: 'ai', text: `DEBUG Fetch Error: ${err.message}` }])
    }
    setLoading(false)
  }
  return (
    <div>
      <h1>🤖 RentFlow AI - Sheng / Swahili / English</h1>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>
        {chat.map((m, i) => (
          <div key={i} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', background: m.role === 'user' ? '#111' : 'white', color: m.role === 'user' ? 'white' : '#1e293b', padding: '12px 16px', borderRadius: 16, maxWidth: '85%', lineHeight: 1.5, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', whiteSpace: 'pre-wrap' }}>{m.text}</div>
        ))}
        {loading && <div style={{ color: '#64748b' }}>AI inatype... ⏳</div>}
      </div>
      <form onSubmit={ask} style={{ display: 'flex', gap: 10, marginTop: 16 }}>
        <input className="input" placeholder="Uliza: Nime-collect rent ngapi hii mwezi? / Who has not paid?" value={question} onChange={e => setQuestion(e.target.value)} required />
        <button className="btn-primary">Send</button>
      </form>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        {['Nime-collect rent ngapi hii mwezi?', 'Who has not paid rent?', 'Niko na tenant wangapi?', 'Nipe advice ya ku-grow rentals'].map(q => (
          <button key={q} onClick={() => setQuestion(q)} style={{ background: 'white', border: '1px solid #e2e8f0', padding: '8px 12px', borderRadius: 20, cursor: 'pointer', fontSize: 13 }}>{q}</button>
        ))}
      </div>
    </div>
  )
}