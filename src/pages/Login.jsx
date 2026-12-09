import { useState } from 'react'
import { supabase } from '../supabaseClient'
export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignup, setIsSignup] = useState(false)
  async function handle(e) {
    e.preventDefault()
    if (isSignup) {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) alert(error.message)
      else alert('Account created! Now login.')
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) alert(error.message)
      else window.location.href = '/'
    }
  }
  return (
    <div style={{ maxWidth: 400, margin: '80px auto', background: 'white', padding: 30, borderRadius: 10 }}>
      <h1>{isSignup ? 'Create Account' : 'Login to RentFlow'}</h1>
      <form onSubmit={handle} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <input placeholder="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} required style={{ padding: 10 }} />
        <input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} required style={{ padding: 10 }} />
        <button style={{ padding: 12, background: '#111827', color: 'white', border: 'none', borderRadius: 5 }}>{isSignup ? 'Sign Up' : 'Login'}</button>
      </form>
      <button onClick={() => setIsSignup(!isSignup)} style={{ marginTop: 15, background: 'none', border: 'none', color: 'blue', cursor: 'pointer' }}>
        {isSignup ? 'Already have account? Login' : 'No account? Sign Up'}
      </button>
    </div>
  )
}
