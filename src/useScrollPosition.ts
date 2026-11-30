import { useEffect, useState } from 'react'

export interface ScrollPosition {
  /** Horizontal scroll offset in pixels. */
  x: number
  /** Vertical scroll offset in pixels. */
  y: number
}

function readPosition(): ScrollPosition {
  if (typeof window === 'undefined') return { x: 0, y: 0 }
  return { x: window.scrollX, y: window.scrollY }
}

/**
 * Live window scroll position, updating on `scroll` events. Returns
 * `{ x: 0, y: 0 }` during server-side rendering.
 */
export function useScrollPosition(): ScrollPosition {
  const [position, setPosition] = useState<ScrollPosition>(readPosition)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const onScroll = () => setPosition(readPosition())
    setPosition(readPosition())
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return position
}
