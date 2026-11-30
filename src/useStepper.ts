import { useCallback, useMemo, useState } from 'react'

export interface UseStepperActions {
  /** Move to the next step, unless already on the last one. */
  next: () => void
  /** Move to the previous step, unless already on the first one. */
  back: () => void
  /** Jump to a step by index; out-of-range indexes are clamped. */
  goTo: (index: number) => void
  /** Return to the first step. */
  reset: () => void
  /** Whether a next step exists. */
  canNext: boolean
  /** Whether a previous step exists. */
  canBack: boolean
  /** Whether the current step is the first one. */
  isFirst: boolean
  /** Whether the current step is the last one. */
  isLast: boolean
  /** The total number of steps. */
  total: number
}

/**
 * Step state for a multi-step flow such as a wizard or checkout.
 * Pass either a step count or an array of step labels — the hook
 * returns the current index and stable navigation actions, clamped
 * so `next`/`back`/`goTo` can never leave the valid range.
 */
export function useStepper(
  steps: number | readonly string[],
  initialStep = 0,
): [number, UseStepperActions] {
  const total = typeof steps === 'number' ? steps : steps.length

  const clamp = useCallback(
    (index: number) => Math.min(Math.max(index, 0), Math.max(total - 1, 0)),
    [total],
  )

  const [index, setIndex] = useState(() => clamp(initialStep))

  const next = useCallback(
    () => setIndex(prev => clamp(prev + 1)),
    [clamp],
  )
  const back = useCallback(
    () => setIndex(prev => clamp(prev - 1)),
    [clamp],
  )
  const goTo = useCallback((step: number) => setIndex(clamp(step)), [clamp])
  const reset = useCallback(() => setIndex(clamp(initialStep)), [clamp, initialStep])

  const actions = useMemo<UseStepperActions>(
    () => ({
      next,
      back,
      goTo,
      reset,
      canNext: index < total - 1,
      canBack: index > 0,
      isFirst: index === 0,
      isLast: index >= total - 1,
      total,
    }),
    [next, back, goTo, reset, index, total],
  )

  return [index, actions]
}
