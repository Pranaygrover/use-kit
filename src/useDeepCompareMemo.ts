import { useRef } from 'react'

/** Deep equality for plain objects, arrays, Dates and primitives. */
function isDeepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true
  if (
    typeof a !== 'object' ||
    typeof b !== 'object' ||
    a === null ||
    b === null
  ) {
    return false
  }
  if (a instanceof Date && b instanceof Date) {
    return a.getTime() === b.getTime()
  }
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) {
      return false
    }
    return a.every((item, index) => isDeepEqual(item, b[index]))
  }
  const keysA = Object.keys(a)
  const keysB = Object.keys(b)
  if (keysA.length !== keysB.length) return false
  return keysA.every(
    key =>
      Object.prototype.hasOwnProperty.call(b, key) &&
      isDeepEqual(
        (a as Record<string, unknown>)[key],
        (b as Record<string, unknown>)[key],
      ),
  )
}

/**
 * Returns `value`, but keeps the previous reference as long as the new
 * value is deeply equal to it. Useful for objects built inline on every
 * render (e.g. a query or chart config) that would otherwise retrigger
 * effects and memoised children on every render.
 */
export function useDeepCompareMemo<T>(value: T): T {
  const ref = useRef(value)

  if (!isDeepEqual(ref.current, value)) {
    ref.current = value
  }

  return ref.current
}
