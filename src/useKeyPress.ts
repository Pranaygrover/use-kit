import { useEffect, useState } from 'react'

/**
 * True while `targetKey` is held down. Listens for `keydown` and
 * `keyup` on `window`; a different key never changes the state, and
 * losing window focus resets it. The listeners are removed on unmount
 * or when `targetKey` changes.
 */
export function useKeyPress(targetKey: string): boolean {
  const [pressed, setPressed] = useState(false)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === targetKey) setPressed(true)
    }
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === targetKey) setPressed(false)
    }
    const onBlur = () => setPressed(false)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
    }
  }, [targetKey])

  return pressed
}
