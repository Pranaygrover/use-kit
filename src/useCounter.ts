import { useCallback, useMemo, useState } from 'react'

export interface UseCounterActions {
  /** Increase the count by `step` (default 1). */
  increment: (step?: number) => void
  /** Decrease the count by `step` (default 1). */
  decrement: (step?: number) => void
  /** Set the count to an explicit value. */
  set: (value: number) => void
  /** Reset the count to the initial value. */
  reset: () => void
  /** The initial value the counter resets to. */
  initialValue: number
}

export interface UseCounterOptions {
  /** Lower bound; the count never goes below it. */
  min?: number
  /** Upper bound; the count never goes above it. */
  max?: number
}

/**
 * A numeric counter with increment, decrement, set and reset. Pass
 * `min`/`max` to clamp the count inside a range. The actions object
 * is stable across renders.
 */
export function useCounter(
  initialValue = 0,
  options: UseCounterOptions = {},
): [number, UseCounterActions] {
  const { min, max } = options

  const clamp = useCallback(
    (value: number) => {
      if (min !== undefined) value = Math.max(min, value)
      if (max !== undefined) value = Math.min(max, value)
      return value
    },
    [min, max],
  )

  const [count, setCount] = useState(() => clamp(initialValue))

  const increment = useCallback(
    (step = 1) => setCount(prev => clamp(prev + step)),
    [clamp],
  )

  const decrement = useCallback(
    (step = 1) => setCount(prev => clamp(prev - step)),
    [clamp],
  )

  const set = useCallback((value: number) => setCount(clamp(value)), [clamp])

  const reset = useCallback(
    () => setCount(clamp(initialValue)),
    [clamp, initialValue],
  )

  const actions = useMemo(
    () => ({ increment, decrement, set, reset, initialValue }),
    [increment, decrement, set, reset, initialValue],
  )

  return [count, actions]
}
