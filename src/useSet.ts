import { useCallback, useMemo, useRef, useState } from 'react'

export interface UseSetActions<T> {
  /** Add an item to the set (no-op when already present). */
  add: (item: T) => void
  /** Remove an item from the set. */
  delete: (item: T) => void
  /** Whether the item is currently in the set. */
  has: (item: T) => boolean
  /** Add the item when absent, remove it when present. */
  toggle: (item: T) => void
  /** Remove every item. */
  clear: () => void
  /** Restore the initial items. */
  reset: () => void
  /** Number of items currently in the set. */
  size: number
  /** Whether the set has no items. */
  isEmpty: boolean
}

/**
 * A `Set` held in state, with add, delete, has, toggle, clear and
 * reset actions. Every mutation produces a new `Set` instance so
 * React re-renders, and duplicates are impossible by construction.
 * The actions object is stable across renders.
 */
export function useSet<T>(
  initialItems: Iterable<T> = [],
): [Set<T>, UseSetActions<T>] {
  const [set, setSet] = useState<Set<T>>(() => new Set(initialItems))
  // Captured once so `reset` always restores the first items, even if
  // the caller passes a new iterable identity on later renders.
  const initialRef = useRef<Iterable<T>>(initialItems)
  // Mirrors the latest set so `has` can read it from a stable
  // callback.
  const setRef = useRef(set)
  setRef.current = set

  const add = useCallback((item: T) => {
    setSet(prev => {
      if (prev.has(item)) return prev
      const next = new Set(prev)
      next.add(item)
      return next
    })
  }, [])

  const remove = useCallback((item: T) => {
    setSet(prev => {
      if (!prev.has(item)) return prev
      const next = new Set(prev)
      next.delete(item)
      return next
    })
  }, [])

  const has = useCallback((item: T) => setRef.current.has(item), [])

  const toggle = useCallback((item: T) => {
    setSet(prev => {
      const next = new Set(prev)
      if (next.has(item)) {
        next.delete(item)
      } else {
        next.add(item)
      }
      return next
    })
  }, [])

  const clear = useCallback(() => {
    setSet(prev => (prev.size === 0 ? prev : new Set()))
  }, [])

  const reset = useCallback(() => {
    setSet(new Set(initialRef.current))
  }, [])

  const actions = useMemo(
    () => ({
      add,
      delete: remove,
      has,
      toggle,
      clear,
      reset,
      size: set.size,
      isEmpty: set.size === 0,
    }),
    [add, remove, has, toggle, clear, reset, set.size],
  )

  return [set, actions]
}
