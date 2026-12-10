import { useEffect, useState } from 'react'

export default function InstallButton() {
  const [deferred, setDeferred] = useState(null)
  const [showHelp, setShowHelp] = useState(false)
  const [installed, setInstalled] = useState(false)

  useEffect(() => {
    const handler = (e) => { e.preventDefault(); setDeferred(e) }
    window.addEventListener('beforeinstallprompt', handler)
    window.addEventListener('appinstalled', () => { setInstalled(true); setDeferred(null) })
    if (window.matchMedia('(display-mode: standalone)').matches) setInstalled(true)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  if (installed) return <p style={{ fontSize: 12, color: '#16a34a', marginTop: 10 }}>✅ App Installed</p>

  async function handleClick() {
    // Android / Laptop Chrome - real install prompt
    if (deferred) {
      deferred.prompt()
      const { outcome } = await deferred.userChoice
      if (outcome === 'accepted') setDeferred(null)
      return
    }
    // iPhone / iPad / Safari - show instructions
    setShowHelp(true)
  }

  return (
    <div>
      <button onClick={handleClick} style={{ width: '100%', padding: '12px', background: '#4f46e5', color: 'white', borderRadius: 10, marginTop: 10, fontWeight: 700 }}>
        📲 Install RentFlow App
      </button>
      {showHelp && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, zIndex: 100 }} onClick={() => setShowHelp(false)}>
          <div style={{ background: 'white', color: '#0f172a', padding: 24, borderRadius: 16, maxWidth: 380, width: '100%' }} onClick={e => e.stopPropagation()}>
            <h3>Install on iPhone / iPad</h3>
            <p style={{ margin: '12px 0', lineHeight: 1.6 }}>
              1. Tap the <b>Share</b> button (square with arrow up) at bottom of Safari<br />
              2. Scroll down, tap <b>Add to Home Screen</b><br />
              3. Tap <b>Add</b> on top right<br />
              4. RentFlow icon appears on your home screen like a real app
            </p>
            <p style={{ margin: '12px 0', lineHeight: 1.6, background: '#f1f5f9', padding: 10, borderRadius: 8 }}>
              <b>On Android Chrome:</b> Tap 3 dots top right → Add to Home Screen / Install app
            </p>
            <button onClick={() => setShowHelp(false)} style={{ width: '100%', padding: 12, background: '#0f172a', color: 'white', borderRadius: 8 }}>Got it</button>
          </div>
        </div>
      )}
    </div>
  )
}