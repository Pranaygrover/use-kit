import { useEffect, useRef, useState } from 'react'

/**
 * Returns `value`, updated at most once per `delay` milliseconds. The
 * first change in a window applies immediately (leading edge); changes
 * made while a window is open are held, and the latest one applies when
 * the window ends (trailing edge). Useful for scroll and resize values.
 */
export function useThrottle<T>(value: T, delay = 300): T {
  const [throttledValue, setThrottledValue] = useState(value)
  const latestValueRef = useRef(value)
  const appliedValueRef = useRef(value)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    latestValueRef.current = value

    // No change from what is applied (including the initial mount):
    // nothing to do, and no window to open.
    if (value === appliedValueRef.current) return

    // A window is already open: the trailing update at its end will
    // pick up this value.
    if (timeoutRef.current !== null) return

    // Leading edge: apply immediately and open a window.
    setThrottledValue(value)
    appliedValueRef.current = value
    const tick = () => {
      timeoutRef.current = null
      if (latestValueRef.current !== appliedValueRef.current) {
        // Trailing edge: apply the latest value and open a new window.
        setThrottledValue(latestValueRef.current)
        appliedValueRef.current = latestValueRef.current
        timeoutRef.current = setTimeout(tick, delay)
      }
    }
    timeoutRef.current = setTimeout(tick, delay)
  }, [value, delay])

  // Cancel any open window on unmount so no state update fires after.
  useEffect(
    () => () => {
      if (timeoutRef.current !== null) clearTimeout(timeoutRef.current)
    },
    [],
  )

  return throttledValue
}
