import { useEffect, useRef } from 'react'

/** Returns the value from the previous render, or `undefined` on the first. */
export function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T | undefined>(undefined)

  useEffect(() => {
    ref.current = value
  }, [value])

  return ref.current
}
