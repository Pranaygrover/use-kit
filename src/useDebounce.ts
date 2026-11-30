import { useEffect, useState } from 'react'

/**
 * Returns `value` only after it has stayed unchanged for `delay`
 * milliseconds. Useful for search inputs and other fast-changing values.
 */
export function useDebounce<T>(value: T, delay = 300): T {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debouncedValue
}
