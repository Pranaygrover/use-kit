import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useDarkMode } from './useDarkMode'

type ChangeListener = (event: { matches: boolean }) => void

interface MatchMediaMock {
  matchMedia: ReturnType<typeof vi.fn>
  setMatches: (next: boolean) => void
}

function installMatchMediaMock(initialMatches: boolean): MatchMediaMock {
  let matches = initialMatches
  const listeners = new Set<ChangeListener>()
  const matchMedia = vi.fn(() => ({
    get matches() {
      return matches
    },
    media: '(prefers-color-scheme: dark)',
    addEventListener: vi.fn((_type: string, listener: ChangeListener) => {
      listeners.add(listener)
    }),
    removeEventListener: vi.fn(
      (_type: string, listener: ChangeListener) => {
        listeners.delete(listener)
      },
    ),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(() => false),
    onchange: null,
  }))
  vi.stubGlobal('matchMedia', matchMedia)
  return {
    matchMedia,
    setMatches(next: boolean) {
      matches = next
      listeners.forEach(listener => listener({ matches: next }))
    },
  }
}

beforeEach(() => {
  window.localStorage.clear()
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  window.localStorage.clear()
  document.documentElement.classList.remove('dark')
})

describe('useDarkMode', () => {
  it('follows the system dark preference initially and adds the dark class', () => {
    installMatchMediaMock(true)
    const { result } = renderHook(() => useDarkMode())
    expect(result.current[0]).toBe(true)
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('follows the system light preference initially', () => {
    installMatchMediaMock(false)
    const { result } = renderHook(() => useDarkMode())
    expect(result.current[0]).toBe(false)
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('prefers the stored value over the system preference', () => {
    installMatchMediaMock(true)
    window.localStorage.setItem('use-kit-dark-mode', 'false')
    const { result } = renderHook(() => useDarkMode())
    expect(result.current[0]).toBe(false)

    window.localStorage.clear()
    window.localStorage.setItem('use-kit-dark-mode', 'true')
    installMatchMediaMock(false)
    const second = renderHook(() => useDarkMode())
    expect(second.result.current[0]).toBe(true)
  })

  it('toggle flips the value, persists it and toggles the class', () => {
    installMatchMediaMock(false)
    const { result } = renderHook(() => useDarkMode())
    act(() => result.current[1].toggle())
    expect(result.current[0]).toBe(true)
    expect(window.localStorage.getItem('use-kit-dark-mode')).toBe('true')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    act(() => result.current[1].toggle())
    expect(result.current[0]).toBe(false)
    expect(window.localStorage.getItem('use-kit-dark-mode')).toBe('false')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('enable, disable and set work and persist', () => {
    installMatchMediaMock(false)
    const { result } = renderHook(() => useDarkMode())
    act(() => result.current[1].enable())
    expect(result.current[0]).toBe(true)
    expect(window.localStorage.getItem('use-kit-dark-mode')).toBe('true')
    act(() => result.current[1].disable())
    expect(result.current[0]).toBe(false)
    act(() => result.current[1].set(true))
    expect(result.current[0]).toBe(true)
    expect(window.localStorage.getItem('use-kit-dark-mode')).toBe('true')
  })

  it('follows system changes while no preference is stored', () => {
    const mock = installMatchMediaMock(false)
    const { result } = renderHook(() => useDarkMode())
    act(() => {
      mock.setMatches(true)
    })
    expect(result.current[0]).toBe(true)
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    act(() => {
      mock.setMatches(false)
    })
    expect(result.current[0]).toBe(false)
  })

  it('ignores system changes once a preference is stored', () => {
    const mock = installMatchMediaMock(false)
    const { result } = renderHook(() => useDarkMode())
    act(() => result.current[1].set(true))
    act(() => {
      mock.setMatches(false)
    })
    expect(result.current[0]).toBe(true)
    act(() => {
      mock.setMatches(true)
    })
    expect(result.current[0]).toBe(true)
  })

  it('keeps the actions object stable across renders', () => {
    installMatchMediaMock(false)
    const { result, rerender } = renderHook(() => useDarkMode())
    const first = result.current[1]
    rerender()
    expect(result.current[1]).toBe(first)
    act(() => result.current[1].toggle())
    expect(result.current[1]).toBe(first)
  })

  it('removes the dark class on unmount', () => {
    installMatchMediaMock(true)
    const { unmount } = renderHook(() => useDarkMode())
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    unmount()
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('reads a different storage key when it changes', () => {
    installMatchMediaMock(true)
    window.localStorage.setItem('theme-b', 'false')
    const { result, rerender } = renderHook(
      ({ storageKey }) => useDarkMode({ storageKey }),
      { initialProps: { storageKey: 'theme-a' } },
    )
    expect(result.current[0]).toBe(true)
    rerender({ storageKey: 'theme-b' })
    expect(result.current[0]).toBe(false)
  })

  it('uses defaultValue when neither a stored nor a system preference exists', () => {
    // No matchMedia mock: jsdom has no matchMedia.
    const { result } = renderHook(() =>
      useDarkMode({ defaultValue: true }),
    )
    expect(result.current[0]).toBe(true)
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('defaults to light when neither a stored nor a system preference exists', () => {
    const { result } = renderHook(() => useDarkMode())
    expect(result.current[0]).toBe(false)
  })
})
