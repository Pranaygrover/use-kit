import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

export interface UseCountdownActions {
  /** Whether the countdown is currently ticking. */
  isRunning: boolean
  /** Start (or resume) the countdown. Does nothing at zero. */
  start: () => void
  /** Pause the countdown. */
  pause: () => void
  /** Restore the initial value (or the given value) and stop. */
  reset: (seconds?: number) => void
}

/**
 * Counts down from `initialSeconds` once per second, stopping at zero.
 * Returns the seconds left and an actions object with stable callbacks.
 * Only the initial value is used; changing it later has no effect.
 */
export function useCountdown(
  initialSeconds: number,
  options?: { autoStart?: boolean },
): [number, UseCountdownActions] {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds)
  const [isRunning, setIsRunning] = useState(options?.autoStart ?? false)
  const initialRef = useRef(initialSeconds)

  const start = useCallback(() => setIsRunning(true), [])
  const pause = useCallback(() => setIsRunning(false), [])
  const reset = useCallback((seconds?: number) => {
    setSecondsLeft(seconds ?? initialRef.current)
    setIsRunning(false)
  }, [])

  const actions = useMemo(
    () => ({ isRunning, start, pause, reset }),
    [isRunning, start, pause, reset],
  )

  useEffect(() => {
    if (!isRunning) return
    const id = setInterval(
      () => setSecondsLeft(current => Math.max(0, current - 1)),
      1000,
    )
    return () => clearInterval(id)
  }, [isRunning])

  useEffect(() => {
    if (secondsLeft === 0 && isRunning) setIsRunning(false)
  }, [secondsLeft, isRunning])

  return [secondsLeft, actions]
}
