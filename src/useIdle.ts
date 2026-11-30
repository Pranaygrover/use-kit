import { useEffect, useState } from 'react'

const ACTIVITY_EVENTS = [
  'mousemove',
  'mousedown',
  'keydown',
  'touchstart',
  'scroll',
  'wheel',
] as const

/**
 * Whether the user has been inactive for at least `timeout` milliseconds.
 * Any mouse, keyboard, touch or scroll activity resets the timer. Starts
 * active (`false`) and stays there on the server.
 */
export function useIdle(timeout = 60_000): boolean {
  const [isIdle, setIsIdle] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return

    let timer: ReturnType<typeof setTimeout> | undefined

    const resetTimer = () => {
      setIsIdle(false)
      if (timer !== undefined) clearTimeout(timer)
      timer = setTimeout(() => setIsIdle(true), timeout)
    }

    resetTimer()
    ACTIVITY_EVENTS.forEach(event =>
      window.addEventListener(event, resetTimer),
    )

    return () => {
      if (timer !== undefined) clearTimeout(timer)
      ACTIVITY_EVENTS.forEach(event =>
        window.removeEventListener(event, resetTimer),
      )
    }
  }, [timeout])

  return isIdle
}
