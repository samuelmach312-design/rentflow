import { Link } from 'react-router-dom'
export default function Footer() {
  return (
    <footer style={{background:'#0f172a',color:'#cbd5e1',padding:'40px 20px 100px',marginTop:40}}>
      <div style={{maxWidth:1100,margin:'0 auto',display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:28}}>
        <div><h3 style={{color:'#fff'}}>RentFlow</h3><p>Rental management for Kenyan landlords and caretakers. Auto-invoices, WhatsApp reminders and clear rent records.</p></div>
        <div><h4 style={{color:'#fff'}}>Product</h4><p><Link style={{color:'#cbd5e1'}} to="/pricing">Pricing</Link></p><p><Link style={{color:'#cbd5e1'}} to="/">Dashboard</Link></p></div>
        <div><h4 style={{color:'#fff'}}>Legal</h4><p><Link style={{color:'#cbd5e1'}} to="/privacy">Privacy Policy</Link></p><p><Link style={{color:'#cbd5e1'}} to="/terms">Terms of Service</Link></p><p><Link style={{color:'#cbd5e1'}} to="/refund">Refund Policy</Link></p></div>
        <div><h4 style={{color:'#fff'}}>Contact</h4><p>WhatsApp: <a style={{color:'#22c55e'}} href="https://wa.me/254748440035" target="_blank" rel="noreferrer">0748 440 035</a></p><p>Email: samuelmach.312@gmail.com</p><p>Kenya</p></div>
      </div>
      <p style={{textAlign:'center',marginTop:32,fontSize:13}}>© 2026 RentFlow. All rights reserved.</p>
    </footer>
  )
}


