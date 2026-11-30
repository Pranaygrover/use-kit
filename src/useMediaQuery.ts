import { useEffect, useState } from 'react'

function getMatches(query: string): boolean {
  if (
    typeof window === 'undefined' ||
    typeof window.matchMedia !== 'function'
  ) {
    return false
  }
  return window.matchMedia(query).matches
}

/**
 * Tracks whether the document matches a CSS media query, updating live
 * when the query starts or stops matching. Returns `false` during
 * server-side rendering and in environments without `matchMedia`.
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => getMatches(query))

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return
    }
    const mediaQueryList = window.matchMedia(query)
    setMatches(mediaQueryList.matches)
    const onChange = (event: MediaQueryListEvent) =>
      setMatches(event.matches)
    // `addEventListener` is the modern API; fall back to the deprecated
    // `addListener` for older browsers.
    if (typeof mediaQueryList.addEventListener === 'function') {
      mediaQueryList.addEventListener('change', onChange)
      return () => mediaQueryList.removeEventListener('change', onChange)
    }
    mediaQueryList.addListener(onChange)
    return () => mediaQueryList.removeListener(onChange)
  }, [query])

  return matches
}
