import { useEffect, useState } from 'react'

export interface MousePosition {
  x: number
  y: number
}

/**
 * Live mouse position from `window.mousemove`. Starts at `{ x: 0, y: 0 }`
 * and stays there on the server, where there is no mouse to track.
 */
export function useMousePosition(): MousePosition {
  const [position, setPosition] = useState<MousePosition>({ x: 0, y: 0 })

  useEffect(() => {
    if (typeof window === 'undefined') return
    const onMove = (event: MouseEvent) => {
      setPosition({ x: event.clientX, y: event.clientY })
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  return position
}
