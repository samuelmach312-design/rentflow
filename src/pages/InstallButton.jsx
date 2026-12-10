import { useEffect, useState } from 'react'
export default function InstallButton() {
  const [deferred, setDeferred] = useState(null)
  const [installed, setInstalled] = useState(false)
  useEffect(() => {
    const handler = (e) => { e.preventDefault(); setDeferred(e) }
    window.addEventListener('beforeinstallprompt', handler)
    window.addEventListener('appinstalled', () => { setInstalled(true); setDeferred(null) })
    if (window.matchMedia('(display-mode: standalone)').matches) setInstalled(true)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])
  if (installed) return <p style={{ fontSize: 12, color: '#16a34a' }}>App Installed</p>
  if (!deferred) return <p style={{ fontSize: 12, color: '#94a3b8' }}>Tip: Chrome menu - Install app / Add to Home Screen</p>
  async function install() {
    if (!deferred) return
    deferred.prompt()
    const { outcome } = await deferred.userChoice
    if (outcome === 'accepted') setDeferred(null)
  }
  return <button onClick={install} style={{ width: '100%', padding: '10px', background: '#4f46e5', color: 'white', borderRadius: 8, marginTop: 10 }}>Install RentFlow App</button>
}