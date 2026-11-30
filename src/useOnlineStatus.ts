import { useEffect, useState } from 'react'

function getOnline(): boolean {
  if (typeof navigator === 'undefined') return true
  return navigator.onLine
}

/**
 * Tracks whether the browser is online, updating live on the `online`
 * and `offline` events. Assumes online during server-side rendering.
 */
export function useOnlineStatus(): boolean {
  const [online, setOnline] = useState(getOnline)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const onOnline = () => setOnline(true)
    const onOffline = () => setOnline(false)
    setOnline(getOnline())
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  return online
}
