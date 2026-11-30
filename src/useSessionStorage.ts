import { useCallback, useEffect, useState } from 'react'

function readStoredValue<T>(key: string, initialValue: T): T {
  try {
    const item = window.sessionStorage.getItem(key)
    return item !== null ? (JSON.parse(item) as T) : initialValue
  } catch {
    return initialValue
  }
}

/**
 * `useState` persisted to `sessionStorage`. Values are JSON-serialized
 * and live only for the tab session. Falls back to `initialValue` when
 * nothing is stored or the stored value cannot be parsed. Returns
 * `[value, setValue, removeValue]`.
 */
export function useSessionStorage<T>(
  key: string,
  initialValue: T,
): [T, (value: T | ((prev: T) => T)) => void, () => void] {
  const [storedValue, setStoredValue] = useState<T>(() =>
    readStoredValue(key, initialValue),
  )

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStoredValue(prev => {
        const next =
          typeof value === 'function'
            ? (value as (prev: T) => T)(prev)
            : value
        try {
          window.sessionStorage.setItem(key, JSON.stringify(next))
        } catch {
          // Storage can be unavailable (private mode, quota). Keep the
          // in-memory value and carry on.
        }
        return next
      })
    },
    [key],
  )

  const removeValue = useCallback(() => {
    try {
      window.sessionStorage.removeItem(key)
    } catch {
      // Ignore storage errors.
    }
    setStoredValue(initialValue)
  }, [key, initialValue])

  // Re-read when the key changes.
  useEffect(() => {
    setStoredValue(readStoredValue(key, initialValue))
  }, [key])

  return [storedValue, setValue, removeValue]
}
