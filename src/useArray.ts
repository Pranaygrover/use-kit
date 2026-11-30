import { useCallback, useMemo, useRef, useState } from 'react'

export interface UseArrayActions<T> {
  /** Add an item to the end of the array. */
  push: (item: T) => void
  /** Remove the last item and return it, or `undefined` when empty. */
  pop: () => T | undefined
  /** Remove the item at `index`; does nothing for an out-of-range index. */
  removeAt: (index: number) => void
  /** Insert an item at `index`, shifting later items right. */
  insertAt: (index: number, item: T) => void
  /** Replace the item at `index`; does nothing for an out-of-range index. */
  updateAt: (index: number, item: T) => void
  /** Remove every item. */
  clear: () => void
  /** Restore the initial items. */
  reset: () => void
  /** Number of items currently in the array. */
  length: number
  /** Whether the array has no items. */
  isEmpty: boolean
}

/**
 * An array held in state, with push, pop, insert, update, remove,
 * clear and reset actions. `pop` returns the removed item so callers
 * can use it in the same tick. The actions object is stable across
 * renders.
 */
export function useArray<T>(initialItems: T[] = []): [T[], UseArrayActions<T>] {
  const [items, setItems] = useState<T[]>(initialItems)
  // Captured once so `reset` always restores the first items, even if
  // the caller passes a new array identity on later renders.
  const initialRef = useRef(initialItems)
  // Mirrors the latest items so `pop` can return the removed item from
  // a stable callback.
  const itemsRef = useRef(items)
  itemsRef.current = items

  const push = useCallback((item: T) => {
    setItems(prev => [...prev, item])
  }, [])

  const pop = useCallback((): T | undefined => {
    const current = itemsRef.current
    if (current.length === 0) return undefined
    setItems(prev => prev.slice(0, -1))
    return current[current.length - 1]
  }, [])

  const removeAt = useCallback((index: number) => {
    setItems(prev =>
      index < 0 || index >= prev.length
        ? prev
        : [...prev.slice(0, index), ...prev.slice(index + 1)],
    )
  }, [])

  const insertAt = useCallback((index: number, item: T) => {
    setItems(prev => {
      const at = Math.max(0, Math.min(index, prev.length))
      return [...prev.slice(0, at), item, ...prev.slice(at)]
    })
  }, [])

  const updateAt = useCallback((index: number, item: T) => {
    setItems(prev =>
      index < 0 || index >= prev.length
        ? prev
        : prev.map((current, i) => (i === index ? item : current)),
    )
  }, [])

  const clear = useCallback(() => {
    setItems([])
  }, [])

  const reset = useCallback(() => {
    setItems(initialRef.current)
  }, [])

  const actions = useMemo(
    () => ({
      push,
      pop,
      removeAt,
      insertAt,
      updateAt,
      clear,
      reset,
      length: items.length,
      isEmpty: items.length === 0,
    }),
    [push, pop, removeAt, insertAt, updateAt, clear, reset, items.length],
  )

  return [items, actions]
}
