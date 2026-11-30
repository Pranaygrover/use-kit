import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Whether every key in a combination (e.g. `['Control', 's']`) is
 * currently held down. Keys are matched by `event.key`, in any order,
 * and the state resets when any key is released or the window loses
 * focus. Matching is case-insensitive for single-character keys so
 * `['s']` also matches a shifted `S`.
 */
export function useKeyCombo(keys: readonly string[]): boolean {
  const [pressed, setPressed] = useState(false)
  const heldRef = useRef<Set<string>>(new Set())
  const keysRef = useRef(keys)
  keysRef.current = keys

  const matches = useCallback((held: Set<string>) => {
    const wanted = keysRef.current
    if (wanted.length === 0) return false
    return wanted.every(key =>
      held.has(key) ||
      (key.length === 1 && held.has(key.toLowerCase())) ||
      (key.length === 1 && held.has(key.toUpperCase())),
    )
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return
      heldRef.current.add(event.key)
      setPressed(matches(heldRef.current))
    }

    const onKeyUp = (event: KeyboardEvent) => {
      heldRef.current.delete(event.key)
      setPressed(matches(heldRef.current))
    }

    const onBlur = () => {
      heldRef.current.clear()
      setPressed(false)
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
    }
  }, [matches])

  return pressed
}
