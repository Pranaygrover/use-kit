import { useCallback, useMemo, useState } from 'react'

export interface UseUndoActions<T> {
  /** Set a new value, pushing the current one onto the undo stack. */
  set: (value: T | ((prev: T) => T)) => void
  /** Step back to the previous value. No-op when there is nothing to undo. */
  undo: () => void
  /** Step forward to a value undone by `undo`. No-op when at the newest. */
  redo: () => void
  /** Reset to the initial value and clear both stacks. */
  reset: () => void
  /** Whether `undo` would change anything. */
  canUndo: boolean
  /** Whether `redo` would change anything. */
  canRedo: boolean
}

interface UndoState<T> {
  past: T[]
  present: T
  future: T[]
}

/**
 * State with undo and redo. `set` pushes the current value onto the
 * undo stack and clears the redo stack; the stack is capped at `limit`
 * entries (default 50) so history cannot grow without bound.
 */
export function useUndo<T>(
  initialValue: T,
  limit = 50,
): [T, UseUndoActions<T>] {
  const [state, setState] = useState<UndoState<T>>({
    past: [],
    present: initialValue,
    future: [],
  })

  const set = useCallback(
    (value: T | ((prev: T) => T)) => {
      setState(prev => {
        const next =
          typeof value === 'function'
            ? (value as (p: T) => T)(prev.present)
            : value
        if (Object.is(next, prev.present)) return prev
        const past = [...prev.past, prev.present]
        return {
          past:
            past.length > limit ? past.slice(past.length - limit) : past,
          present: next,
          future: [],
        }
      })
    },
    [limit],
  )

  const undo = useCallback(() => {
    setState(prev => {
      if (prev.past.length === 0) return prev
      const past = [...prev.past]
      const present = past.pop() as T
      return { past, present, future: [prev.present, ...prev.future] }
    })
  }, [])

  const redo = useCallback(() => {
    setState(prev => {
      if (prev.future.length === 0) return prev
      const [present, ...future] = prev.future
      return { past: [...prev.past, prev.present], present, future }
    })
  }, [])

  const reset = useCallback(() => {
    setState({ past: [], present: initialValue, future: [] })
  }, [initialValue])

  const actions = useMemo(
    () => ({
      set,
      undo,
      redo,
      reset,
      canUndo: state.past.length > 0,
      canRedo: state.future.length > 0,
    }),
    [set, undo, redo, reset, state.past.length, state.future.length],
  )

  return [state.present, actions]
}
