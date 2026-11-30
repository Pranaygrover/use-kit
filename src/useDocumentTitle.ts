import { useEffect } from 'react'

/**
 * Sets `document.title` while mounted and restores the previous title
 * on unmount or when the title changes.
 */
export function useDocumentTitle(title: string): void {
  useEffect(() => {
    if (typeof document === 'undefined') return
    const previous = document.title
    document.title = title
    return () => {
      document.title = previous
    }
  }, [title])
}
