import { useEffect, useRef, useState } from 'react'

export interface UseThrottleValueOptions {
  /** Apply the first change in a window immediately. Default: true. */
  leading?: boolean
  /** Apply the latest held change when a window ends. Default: true. */
  trailing?: boolean
}

/**
 * Returns `value`, updated at most once per `delay` milliseconds, with
 * configurable edges. With `leading` (default true) the first change in
 * a window applies immediately; with `trailing` (default true) the
 * latest change made inside a window applies when the window ends.
 * Set `leading: false` to hold the first change until the delay, or
 * `trailing: false` to drop changes made inside a window. With both
 * off, the value never updates.
 */
export function useThrottleValue<T>(
  value: T,
  delay = 300,
  options?: UseThrottleValueOptions,
): T {
  const { leading = true, trailing = true } = options ?? {}
  const [throttledValue, setThrottledValue] = useState(value)
  const latestValueRef = useRef(value)
  const appliedValueRef = useRef(value)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    latestValueRef.current = value

    // No change from what is applied (including the initial mount):
    // nothing to do, and no window to open.
    if (value === appliedValueRef.current) return
    if (!leading && !trailing) return

    // A window is already open: the trailing update at its end will
    // pick up this value.
    if (timeoutRef.current !== null) return

    // Leading edge: apply immediately and open a window.
    if (leading) {
      setThrottledValue(value)
      appliedValueRef.current = value
    }
    const tick = () => {
      timeoutRef.current = null
      if (trailing && latestValueRef.current !== appliedValueRef.current) {
        // Trailing edge: apply the latest value and open a new window.
        setThrottledValue(latestValueRef.current)
        appliedValueRef.current = latestValueRef.current
        timeoutRef.current = setTimeout(tick, delay)
      }
    }
    timeoutRef.current = setTimeout(tick, delay)
  }, [value, delay, leading, trailing])

  // Cancel any open window on unmount so no state update fires after.
  useEffect(
    () => () => {
      if (timeoutRef.current !== null) clearTimeout(timeoutRef.current)
    },
    [],
  )

  return throttledValue
}
