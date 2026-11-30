import { useEffect, useRef } from 'react'

/**
 * Runs `callback` every `delay` milliseconds. Pass `null` as the delay to
 * pause. The latest callback is always used, so the interval never goes
 * stale and never needs to restart when the callback changes.
 */
export function useInterval(callback: () => void, delay: number | null): void {
  const savedCallback = useRef(callback)

  useEffect(() => {
    savedCallback.current = callback
  }, [callback])

  useEffect(() => {
    if (delay === null) return
    const id = setInterval(() => savedCallback.current(), delay)
    return () => clearInterval(id)
  }, [delay])
}
