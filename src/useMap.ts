import { useCallback, useMemo, useRef, useState } from 'react'

export interface UseMapActions<K, V> {
  /** Set a key to a value (adds the key when absent). */
  set: (key: K, value: V) => void
  /** Remove a key from the map. */
  delete: (key: K) => void
  /** Read the value for a key (`undefined` when absent). */
  get: (key: K) => V | undefined
  /** Whether the key is currently in the map. */
  has: (key: K) => boolean
  /** Remove every entry. */
  clear: () => void
  /** Restore the initial entries. */
  reset: () => void
  /** Number of entries currently in the map. */
  size: number
  /** Whether the map has no entries. */
  isEmpty: boolean
}

/**
 * A `Map` held in state, with set, delete, get, has, clear and
 * reset actions. Every mutation produces a new `Map` instance so
 * React re-renders, and the actions object is stable across renders.
 */
export function useMap<K, V>(
  initialEntries: Iterable<readonly [K, V]> = [],
): [Map<K, V>, UseMapActions<K, V>] {
  const [map, setMap] = useState<Map<K, V>>(() => new Map(initialEntries))
  // Captured once so `reset` always restores the first entries, even
  // if the caller passes a new iterable identity on later renders.
  const initialRef = useRef<Iterable<readonly [K, V]>>(initialEntries)
  // Mirrors the latest map so `get` and `has` can read it from
  // stable callbacks.
  const mapRef = useRef(map)
  mapRef.current = map

  const set = useCallback((key: K, value: V) => {
    setMap(prev => {
      if (prev.get(key) === value) return prev
      const next = new Map(prev)
      next.set(key, value)
      return next
    })
  }, [])

  const remove = useCallback((key: K) => {
    setMap(prev => {
      if (!prev.has(key)) return prev
      const next = new Map(prev)
      next.delete(key)
      return next
    })
  }, [])

  const get = useCallback((key: K) => mapRef.current.get(key), [])

  const has = useCallback((key: K) => mapRef.current.has(key), [])

  const clear = useCallback(() => {
    setMap(prev => (prev.size === 0 ? prev : new Map()))
  }, [])

  const reset = useCallback(() => {
    setMap(new Map(initialRef.current))
  }, [])

  const actions = useMemo(
    () => ({
      set,
      delete: remove,
      get,
      has,
      clear,
      reset,
      size: map.size,
      isEmpty: map.size === 0,
    }),
    [set, remove, get, has, clear, reset, map.size],
  )

  return [map, actions]
}
