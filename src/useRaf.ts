import { useEffect, useRef } from 'react'

/**
 * Runs `callback` on every animation frame while `active`, passing the
 * frame timestamp. Always calls the latest callback, so an inline
 * function never restarts the loop. Does nothing on the server or where
 * `requestAnimationFrame` is unavailable.
 */
export function useRaf(callback: (time: number) => void, active = true): void {
  const callbackRef = useRef(callback)
  callbackRef.current = callback

  useEffect(() => {
    if (!active) return
    if (typeof window === 'undefined') return
    if (typeof window.requestAnimationFrame !== 'function') return

    let rafId = 0
    const loop = (time: number) => {
      callbackRef.current(time)
      rafId = window.requestAnimationFrame(loop)
    }
    rafId = window.requestAnimationFrame(loop)
    return () => window.cancelAnimationFrame(rafId)
  }, [active])
}
