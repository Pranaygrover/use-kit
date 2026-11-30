import { useEffect, useState } from 'react'

/**
 * `false` during the first render (and on the server), `true` once the
 * component is mounted in the browser. Useful for gating browser-only
 * rendering to avoid hydration mismatches.
 */
export function useIsClient(): boolean {
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  return isClient
}
