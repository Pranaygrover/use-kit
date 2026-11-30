import { useEffect, useState } from 'react'

export interface WindowSize {
  /** Viewport width in pixels. */
  width: number
  /** Viewport height in pixels. */
  height: number
}

function getSize(): WindowSize {
  if (typeof window === 'undefined') {
    return { width: 0, height: 0 }
  }
  return { width: window.innerWidth, height: window.innerHeight }
}

/**
 * Tracks the viewport size, updating live on `resize`. Returns
 * `{ width: 0, height: 0 }` during server-side rendering.
 */
export function useWindowSize(): WindowSize {
  const [size, setSize] = useState<WindowSize>(getSize)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const onResize = () => setSize(getSize())
    setSize(getSize())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return size
}
