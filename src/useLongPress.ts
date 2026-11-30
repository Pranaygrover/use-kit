import { useCallback, useEffect, useRef, useState } from 'react'

export interface UseLongPressOptions {
  /** Milliseconds the press must be held before the callback fires. Default 500. */
  delay?: number
  /** Called when the press starts. */
  onStart?: () => void
  /** Called when the press is released before the delay elapses. */
  onCancel?: () => void
}

/**
 * Fires `callback` once the user holds a press on an element for
 * `delay` ms. Attach the returned ref to the element; the boolean is
 * true while a press is held. Releasing early cancels the pending
 * callback (and calls `onCancel`). Listens to pointer events with a
 * mouse fallback, so it works in browsers without pointer events and
 * in jsdom. The callback is always the latest one passed in.
 */
export function useLongPress<T extends HTMLElement = HTMLDivElement>(
  callback: () => void,
  options: UseLongPressOptions = {},
): [(node: T | null) => void, boolean] {
  const { delay = 500, onStart, onCancel } = options

  const [element, setElement] = useState<T | null>(null)
  const [pressing, setPressing] = useState(false)

  const callbackRef = useRef(callback)
  callbackRef.current = callback
  const onStartRef = useRef(onStart)
  onStartRef.current = onStart
  const onCancelRef = useRef(onCancel)
  onCancelRef.current = onCancel
  const delayRef = useRef(delay)
  delayRef.current = delay

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pressingRef = useRef(false)
  const firedRef = useRef(false)

  const ref = useCallback((node: T | null) => {
    setElement(node)
  }, [])

  useEffect(() => {
    if (!element) return

    const clearTimer = () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }

    const start = () => {
      // Pointer and mouse events both fire for one press in real
      // browsers; only the first one starts the timer.
      if (pressingRef.current) return
      pressingRef.current = true
      firedRef.current = false
      setPressing(true)
      onStartRef.current?.()
      timerRef.current = setTimeout(() => {
        timerRef.current = null
        firedRef.current = true
        callbackRef.current()
      }, delayRef.current)
    }

    const end = () => {
      if (!pressingRef.current) return
      pressingRef.current = false
      setPressing(false)
      const fired = firedRef.current
      clearTimer()
      if (!fired) onCancelRef.current?.()
    }

    element.addEventListener('pointerdown', start)
    element.addEventListener('mousedown', start)
    element.addEventListener('pointerup', end)
    element.addEventListener('pointerleave', end)
    element.addEventListener('pointercancel', end)
    element.addEventListener('mouseup', end)
    element.addEventListener('mouseleave', end)

    return () => {
      clearTimer()
      pressingRef.current = false
      element.removeEventListener('pointerdown', start)
      element.removeEventListener('mousedown', start)
      element.removeEventListener('pointerup', end)
      element.removeEventListener('pointerleave', end)
      element.removeEventListener('pointercancel', end)
      element.removeEventListener('mouseup', end)
      element.removeEventListener('mouseleave', end)
    }
  }, [element])

  return [ref, pressing]
}
