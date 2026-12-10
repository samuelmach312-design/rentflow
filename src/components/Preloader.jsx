export default function Preloader() {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: '#000', display: 'flex',
      flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      zIndex: 9999
    }}>
      <div style={{
        width: 100, height: 100, background: '#4f46e5', borderRadius: 24,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 64, fontWeight: 800, color: 'white',
        animation: 'pulseR 1.2s ease-in-out infinite',
        boxShadow: '0 0 60px rgba(79,70,229,0.6)'
      }}>R</div>
      <div style={{ color: 'white', fontSize: 22, fontWeight: 800, marginTop: 18, letterSpacing: 1 }}>RentFlow</div>
      <div style={{ color: '#94a3b8', fontSize: 13, marginTop: 6 }}>Landlord Suite</div>
      <style>{`@keyframes pulseR { 0%,100% { transform: scale(1); } 50% { transform: scale(1.08); } }`}</style>
    </div>
  )
}