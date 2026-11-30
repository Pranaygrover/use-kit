import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'

export interface ElementSize {
  /** Element width in pixels. */
  width: number
  /** Element height in pixels. */
  height: number
}

/**
 * Tracks an element's size with `ResizeObserver`. Returns a ref to
 * attach to the element and its current `{ width, height }`. Returns
 * `{ width: 0, height: 0 }` before the first measurement and in
 * environments without `ResizeObserver`.
 */
export function useElementSize<T extends HTMLElement = HTMLDivElement>(): [
  RefObject<T>,
  ElementSize,
] {
  const ref = useRef<T>(null)
  const [size, setSize] = useState<ElementSize>({ width: 0, height: 0 })

  useEffect(() => {
    const element = ref.current
    if (!element || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(entries => {
      const entry = entries[0]
      if (!entry) return
      const { width, height } = entry.contentRect
      setSize({ width, height })
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return [ref, size]
}
