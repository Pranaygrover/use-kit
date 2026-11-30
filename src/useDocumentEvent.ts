import { useEffect, useRef } from 'react'

/**
 * Attaches an event listener to `document` and keeps the latest
 * handler, so the listener never goes stale and never needs to
 * re-subscribe when the handler changes. The listener is removed on
 * unmount, or when the event name changes.
 */
export function useDocumentEvent<K extends keyof DocumentEventMap>(
  eventName: K,
  handler: (event: DocumentEventMap[K]) => void,
  options?: boolean | AddEventListenerOptions,
): void {
  const savedHandler = useRef(handler)

  useEffect(() => {
    savedHandler.current = handler
  }, [handler])

  useEffect(() => {
    const listener = (event: Event) =>
      savedHandler.current(event as DocumentEventMap[K])
    document.addEventListener(eventName, listener, options)
    return () => document.removeEventListener(eventName, listener, options)
  }, [eventName, options])
}
