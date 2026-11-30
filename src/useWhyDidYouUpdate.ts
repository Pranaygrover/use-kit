import { useEffect, useRef } from 'react'

/**
 * Development helper: after every render, logs which props changed
 * since the previous render (added, removed, or a new value by
 * reference). Nothing is logged on mount or when nothing changed,
 * so it stays quiet in a healthy render loop. Pass the component
 * name and the props object to watch.
 */
export function useWhyDidYouUpdate(
  name: string,
  props: Record<string, unknown>,
): void {
  const previousProps = useRef<Record<string, unknown> | undefined>(
    undefined,
  )

  useEffect(() => {
    if (previousProps.current === undefined) {
      previousProps.current = props
      return
    }

    const allKeys = new Set([
      ...Object.keys(previousProps.current),
      ...Object.keys(props),
    ])
    const changes: Record<string, { from: unknown; to: unknown }> = {}
    for (const key of allKeys) {
      if (previousProps.current[key] !== props[key]) {
        changes[key] = {
          from: previousProps.current[key],
          to: props[key],
        }
      }
    }

    if (Object.keys(changes).length > 0) {
      console.log(`[why-did-you-update] ${name}`, changes)
    }

    previousProps.current = props
  })
}
