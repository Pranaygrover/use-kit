import { useCallback, useMemo, useRef, useState } from 'react'

export interface UseQueueActions<T> {
  /** Add an item to the back of the queue. */
  enqueue: (item: T) => void
  /** Remove the front item and return it, or `undefined` when empty. */
  dequeue: () => T | undefined
  /** Look at the front item without removing it. */
  peek: () => T | undefined
  /** Remove every item. */
  clear: () => void
  /** Number of items currently queued. */
  size: number
  /** Whether the queue has no items. */
  isEmpty: boolean
}

/**
 * A FIFO queue held in state. Returns the items in order plus actions
 * to enqueue, dequeue, peek and clear. `dequeue` returns the removed
 * item so callers can process it in the same tick.
 */
export function useQueue<T>(initialItems: T[] = []): [T[], UseQueueActions<T>] {
  const [items, setItems] = useState<T[]>(initialItems)
  // Mirrors the latest items so `dequeue`/`peek` can read them from a
  // stable callback without re-creating the actions every render.
  const itemsRef = useRef(items)
  itemsRef.current = items

  const enqueue = useCallback((item: T) => {
    setItems(prev => [...prev, item])
  }, [])

  const dequeue = useCallback((): T | undefined => {
    const current = itemsRef.current
    if (current.length === 0) return undefined
    setItems(prev => prev.slice(1))
    return current[0]
  }, [])

  const peek = useCallback((): T | undefined => itemsRef.current[0], [])

  const clear = useCallback(() => {
    setItems([])
  }, [])

  const actions = useMemo(
    () => ({
      enqueue,
      dequeue,
      peek,
      clear,
      size: items.length,
      isEmpty: items.length === 0,
    }),
    [enqueue, dequeue, peek, clear, items.length],
  )

  return [items, actions]
}
