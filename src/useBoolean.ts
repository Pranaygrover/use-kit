import { useCallback, useMemo, useState } from 'react'

export interface UseBooleanResult {
  /** The current value. */
  value: boolean
  /** Flip the value. */
  toggle: () => void
  /** Set the value to `true`. */
  setTrue: () => void
  /** Set the value to `false`. */
  setFalse: () => void
  /** Set the value explicitly. */
  setValue: (value: boolean) => void
}

/**
 * Boolean state with handy helpers, returned as a single object so
 * callers can destructure only what they need. The returned object
 * is stable across renders (only `value` changes).
 */
export function useBoolean(initialValue = false): UseBooleanResult {
  const [value, setState] = useState(initialValue)

  const toggle = useCallback(() => setState(v => !v), [])
  const setTrue = useCallback(() => setState(true), [])
  const setFalse = useCallback(() => setState(false), [])
  const setValue = useCallback((next: boolean) => setState(next), [])

  return useMemo(
    () => ({ value, toggle, setTrue, setFalse, setValue }),
    [value, toggle, setTrue, setFalse, setValue],
  )
}
