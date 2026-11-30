import { useCallback, useMemo, useState } from 'react'

export interface UseToggleActions {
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
 * Boolean state with handy helpers. Returns the current value and an
 * actions object with stable callbacks.
 */
export function useToggle(initialValue = false): [boolean, UseToggleActions] {
  const [value, setState] = useState(initialValue)

  const toggle = useCallback(() => setState(v => !v), [])
  const setTrue = useCallback(() => setState(true), [])
  const setFalse = useCallback(() => setState(false), [])
  const setValue = useCallback((next: boolean) => setState(next), [])

  const actions = useMemo(
    () => ({ toggle, setTrue, setFalse, setValue }),
    [toggle, setTrue, setFalse, setValue],
  )

  return [value, actions]
}
