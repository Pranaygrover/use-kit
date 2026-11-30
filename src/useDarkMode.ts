import { useCallback, useEffect, useMemo, useState } from 'react'

export interface UseDarkModeOptions {
  /** `localStorage` key for the persisted preference. */
  storageKey?: string
  /**
   * Value used when no preference is stored and the system preference
   * is unavailable. Defaults to `false`.
   */
  defaultValue?: boolean
}

export interface UseDarkModeActions {
  /** Flip between dark and light. */
  toggle: () => void
  /** Switch to dark mode. */
  enable: () => void
  /** Switch to light mode. */
  disable: () => void
  /** Set dark mode explicitly. */
  set: (value: boolean) => void
}

const MEDIA_QUERY = '(prefers-color-scheme: dark)'
const DEFAULT_STORAGE_KEY = 'use-kit-dark-mode'

function getSystemPreference(): boolean | null {
  if (
    typeof window === 'undefined' ||
    typeof window.matchMedia !== 'function'
  ) {
    return null
  }
  return window.matchMedia(MEDIA_QUERY).matches
}

function readStoredValue(storageKey: string): boolean | null {
  try {
    const item = window.localStorage.getItem(storageKey)
    if (item === 'true') return true
    if (item === 'false') return false
    return null
  } catch {
    return null
  }
}

function persistValue(storageKey: string, value: boolean) {
  try {
    window.localStorage.setItem(storageKey, String(value))
  } catch {
    // Storage can be unavailable (private mode, quota). Keep the
    // in-memory value and carry on.
  }
}

/**
 * Dark mode with a persisted preference. Reads the stored value first,
 * then the `prefers-color-scheme` system preference, then
 * `defaultValue`. While no preference is stored, it follows the system
 * live. Applies the `dark` class to `<html>` (removed on unmount).
 * Returns the current value and an actions object with stable callbacks.
 */
export function useDarkMode(
  options?: UseDarkModeOptions,
): [boolean, UseDarkModeActions] {
  const storageKey = options?.storageKey ?? DEFAULT_STORAGE_KEY
  const defaultValue = options?.defaultValue ?? false

  const [isDark, setIsDark] = useState<boolean>(() => {
    const stored = readStoredValue(storageKey)
    if (stored !== null) return stored
    return getSystemPreference() ?? defaultValue
  })

  const set = useCallback(
    (value: boolean) => {
      setIsDark(() => {
        persistValue(storageKey, value)
        return value
      })
    },
    [storageKey],
  )

  const toggle = useCallback(() => {
    setIsDark(prev => {
      const next = !prev
      persistValue(storageKey, next)
      return next
    })
  }, [storageKey])

  const enable = useCallback(() => set(true), [set])
  const disable = useCallback(() => set(false), [set])

  const actions = useMemo(
    () => ({ toggle, enable, disable, set }),
    [toggle, enable, disable, set],
  )

  // Re-read when the storage key or default changes.
  useEffect(() => {
    const stored = readStoredValue(storageKey)
    setIsDark(stored ?? getSystemPreference() ?? defaultValue)
  }, [storageKey, defaultValue])

  // Follow the system preference live, but only while the user has not
  // stored a preference of their own.
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return
    }
    const mediaQueryList = window.matchMedia(MEDIA_QUERY)
    const onChange = (event: MediaQueryListEvent) => {
      if (readStoredValue(storageKey) === null) {
        setIsDark(event.matches)
      }
    }
    // `addEventListener` is the modern API; fall back to the deprecated
    // `addListener` for older browsers.
    if (typeof mediaQueryList.addEventListener === 'function') {
      mediaQueryList.addEventListener('change', onChange)
      return () => mediaQueryList.removeEventListener('change', onChange)
    }
    mediaQueryList.addListener(onChange)
    return () => mediaQueryList.removeListener(onChange)
  }, [storageKey])

  // Apply the `dark` class to <html> for Tailwind-style dark variants.
  useEffect(() => {
    if (typeof document === 'undefined') return
    document.documentElement.classList.toggle('dark', isDark)
    return () => {
      document.documentElement.classList.remove('dark')
    }
  }, [isDark])

  return [isDark, actions]
}
