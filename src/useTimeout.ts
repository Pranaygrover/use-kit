import { useEffect, useRef } from 'react'

/**
 * Runs `callback` once after `delay` milliseconds. Pass `null` as the
 * delay to cancel. The latest callback is always used, so the timeout
 * never goes stale and never needs to restart when the callback changes.
 */
export function useTimeout(callback: () => void, delay: number | null): void {
  const savedCallback = useRef(callback)

  useEffect(() => {
    savedCallback.current = callback
  }, [callback])

  useEffect(() => {
    if (delay === null) return
    const id = setTimeout(() => savedCallback.current(), delay)
    return () => clearTimeout(id)
  }, [delay])
}
