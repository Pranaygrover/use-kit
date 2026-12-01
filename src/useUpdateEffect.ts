import { useEffect, useRef } from 'react'
import type { DependencyList, EffectCallback } from 'react'

/**
 * Like `useEffect`, but skips the effect on the first render and only
 * runs it when the dependencies change afterwards. Useful for effects
 * that should react to updates, not to the initial mount — e.g. saving
 * a value only after the user has changed it.
 */
export function useUpdateEffect(
  effect: EffectCallback,
  deps?: DependencyList,
): void {
  const isFirstRef = useRef(true)

  useEffect(() => {
    if (isFirstRef.current) {
      isFirstRef.current = false
      return
    }
    return effect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
