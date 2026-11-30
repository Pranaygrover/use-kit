import { useEffect, useRef, type MutableRefObject } from 'react'

/**
 * Returns a ref that always holds the latest value, so callbacks and
 * effects can read the current value without re-subscribing every time
 * it changes. The ref updates after each render where the value changed.
 */
export function useLatest<T>(value: T): MutableRefObject<T> {
  const ref = useRef(value)

  useEffect(() => {
    ref.current = value
  }, [value])

  return ref
}
