import { useEffect } from 'react'

/**
 * Sets the page favicon while mounted and restores the previous one on
 * unmount. When the page has no favicon link yet, one is created and
 * removed again on unmount.
 */
export function useFavicon(href: string): void {
  useEffect(() => {
    if (typeof document === 'undefined') return
    const existing = document.querySelector<HTMLLinkElement>(
      'link[rel~="icon"]',
    )
    const previousHref = existing?.getAttribute('href') ?? null
    const link = existing ?? document.createElement('link')
    if (!existing) {
      link.rel = 'icon'
      document.head.appendChild(link)
    }
    link.href = href
    return () => {
      if (previousHref === null) {
        link.remove()
      } else {
        link.href = previousHref
      }
    }
  }, [href])
}
