import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'

export type EventListenerTarget =
  | Window
  | Document
  | HTMLElement
  | RefObject<HTMLElement>
  | null

function resolveTarget(
  target: EventListenerTarget | undefined,
): Window | Document | HTMLElement | null {
  if (target === undefined) return window
  if (target === null) return null
  if (typeof target === 'object' && 'current' in target) {
    return target.current
  }
  return target
}

/**
 * Attaches an event listener to `target` (defaults to `window`) and keeps
 * the latest handler, so the listener never goes stale and never needs to
 * re-subscribe when the handler changes. The listener is removed on
 * unmount, or when the event name or target changes.
 */
export function useEventListener<K extends keyof WindowEventMap>(
  eventName: K,
  handler: (event: WindowEventMap[K]) => void,
  target?: EventListenerTarget,
  options?: boolean | AddEventListenerOptions,
): void {
  const savedHandler = useRef(handler)

  useEffect(() => {
    savedHandler.current = handler
  }, [handler])

  useEffect(() => {
    const resolved = resolveTarget(target)
    if (!resolved) return
    const listener = (event: Event) =>
      savedHandler.current(event as WindowEventMap[K])
    resolved.addEventListener(eventName, listener, options)
    return () => resolved.removeEventListener(eventName, listener, options)
  }, [eventName, target, options])
}
