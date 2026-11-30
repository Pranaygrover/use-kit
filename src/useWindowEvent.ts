import { useEffect, useRef } from 'react'

/**
 * Attaches an event listener to `window` and keeps the latest
 * handler, so the listener never goes stale and never needs to
 * re-subscribe when the handler changes. The listener is removed on
 * unmount, or when the event name changes.
 */
export function useWindowEvent<K extends keyof WindowEventMap>(
  eventName: K,
  handler: (event: WindowEventMap[K]) => void,
  options?: boolean | AddEventListenerOptions,
): void {
  const savedHandler = useRef(handler)

  useEffect(() => {
    savedHandler.current = handler
  }, [handler])

  useEffect(() => {
    const listener = (event: Event) =>
      savedHandler.current(event as WindowEventMap[K])
    window.addEventListener(eventName, listener, options)
    return () => window.removeEventListener(eventName, listener, options)
  }, [eventName, options])
}
