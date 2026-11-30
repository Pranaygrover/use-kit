import { useCallback, useEffect, useState } from 'react'

/**
 * Tracks whether the pointer is hovering over an element. Attach the
 * returned ref to the element; the boolean is true from `mouseenter`
 * until `mouseleave`. The listeners are removed when the element
 * changes or the component unmounts.
 */
export function useHover<T extends HTMLElement = HTMLDivElement>(): [
  (node: T | null) => void,
  boolean,
] {
  const [element, setElement] = useState<T | null>(null)
  const [hovered, setHovered] = useState(false)

  const ref = useCallback((node: T | null) => {
    setElement(node)
  }, [])

  useEffect(() => {
    if (!element) return
    const onEnter = () => setHovered(true)
    const onLeave = () => setHovered(false)
    element.addEventListener('mouseenter', onEnter)
    element.addEventListener('mouseleave', onLeave)
    return () => {
      element.removeEventListener('mouseenter', onEnter)
      element.removeEventListener('mouseleave', onLeave)
    }
  }, [element])

  return [ref, hovered]
}
