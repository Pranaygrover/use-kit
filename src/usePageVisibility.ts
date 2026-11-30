import { useEffect, useState } from 'react'

function getVisible(): boolean {
  if (typeof document === 'undefined') return true
  return document.visibilityState === 'visible'
}

/**
 * Whether the page is currently visible, updating live on the
 * `visibilitychange` event. Useful for pausing work (timers, polling,
 * playback) while the tab is hidden. Assumes visible during
 * server-side rendering.
 */
export function usePageVisibility(): boolean {
  const [visible, setVisible] = useState(getVisible)

  useEffect(() => {
    if (typeof document === 'undefined') return
    const onChange = () => setVisible(getVisible())
    setVisible(getVisible())
    document.addEventListener('visibilitychange', onChange)
    return () => document.removeEventListener('visibilitychange', onChange)
  }, [])

  return visible
}
