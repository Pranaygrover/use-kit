import { useRef } from 'react'

/**
 * Returns `true` during the first render and `false` on every render
 * after that. Useful for render-path branching, e.g. showing a
 * skeleton only on the very first paint.
 */
export function useIsFirstRender(): boolean {
  const isFirstRef = useRef(true)

  if (isFirstRef.current) {
    isFirstRef.current = false
    return true
  }

  return false
}
