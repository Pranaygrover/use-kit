import { useCallback, useEffect, useRef } from 'react'

/**
 * Returns a stable callback that reports whether the component is
 * currently mounted. Useful for guarding async work that may finish
 * after unmount.
 */
export function useIsMounted(): () => boolean {
  const mountedRef = useRef(false)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  return useCallback(() => mountedRef.current, [])
}
