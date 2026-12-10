import { useEffect, useState } from 'react'
export default function InstallButton() {
  const [deferred, setDeferred] = useState(null)
  const [installed, setInstalled] = useState(false)
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent)
  useEffect(() => {
    const handler = (e) => { e.preventDefault(); setDeferred(e) }
    window.addEventListener('beforeinstallprompt', handler)
    window.addEventListener('appinstalled', () => { setInstalled(true); setDeferred(null) })
    if (window.matchMedia('(display-mode: standalone)').matches) setInstalled(true)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])
  // Hide button completely on iPhone - they just use browser, no install needed
  if (isIOS) return null
  if (installed) return <p style={{ fontSize: 12, color: '#16a34a', marginTop: 10 }}>App Installed</p>
  if (!deferred) return null
  async function install() {
    deferred.prompt()
    const { outcome } = await deferred.userChoice
    if (outcome === 'accepted') setDeferred(null)
  }
  return <button onClick={install} style={{ width: '100%', padding: '12px', background: '#4f46e5', color: 'white', borderRadius: 10, marginTop: 10, fontWeight: 700 }}>Install RentFlow App</button>
}