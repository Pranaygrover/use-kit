import { useCallback, useEffect, useRef } from 'react'

/**
 * Returns a stable debounced version of `callback`: calls are delayed
 * until `delay` milliseconds have passed without a new call, and only
 * the latest arguments are used. The returned function always invokes
 * the latest callback, and any pending call is cancelled on unmount.
 */
export function useDebouncedCallback<T extends (...args: never[]) => unknown>(
  callback: T,
  delay = 300,
): T {
  const callbackRef = useRef(callback)
  const delayRef = useRef(delay)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    callbackRef.current = callback
  }, [callback])

  useEffect(() => {
    delayRef.current = delay
  }, [delay])

  // Cancel any pending call on unmount.
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current)
      }
    }
  }, [])

  const debounced = useCallback((...args: Parameters<T>) => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current)
    }
    timerRef.current = setTimeout(() => {
      timerRef.current = null
      callbackRef.current(...args)
    }, delayRef.current)
  }, [])

  return debounced as T
}
