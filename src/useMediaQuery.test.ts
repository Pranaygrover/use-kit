import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useMediaQuery } from './useMediaQuery'

type ChangeListener = (event: { matches: boolean }) => void

interface MediaQueryMock {
  matchMedia: ReturnType<typeof vi.fn>
  setMatches: (query: string, next: boolean) => void
}

function installMatchMediaMock(options?: {
  legacy?: boolean
  initialMatches?: Record<string, boolean>
}): MediaQueryMock {
  const instances = new Map<
    string,
    { matches: boolean; listeners: Set<ChangeListener> }
  >()
  for (const [query, matches] of Object.entries(
    options?.initialMatches ?? {},
  )) {
    instances.set(query, { matches, listeners: new Set() })
  }
  const matchMedia = vi.fn((query: string) => {
    if (!instances.has(query)) {
      instances.set(query, { matches: false, listeners: new Set() })
    }
    const state = instances.get(query)!
    const mql: Record<string, unknown> = {
      get matches() {
        return state.matches
      },
      media: query,
      dispatchEvent: vi.fn(() => false),
      onchange: null,
    }
    if (options?.legacy) {
      mql.addListener = vi.fn((listener: ChangeListener) => {
        state.listeners.add(listener)
      })
      mql.removeListener = vi.fn((listener: ChangeListener) => {
        state.listeners.delete(listener)
      })
    } else {
      mql.addEventListener = vi.fn(
        (_type: string, listener: ChangeListener) => {
          state.listeners.add(listener)
        },
      )
      mql.removeEventListener = vi.fn(
        (_type: string, listener: ChangeListener) => {
          state.listeners.delete(listener)
        },
      )
      mql.addListener = vi.fn()
      mql.removeListener = vi.fn()
    }
    return mql
  })
  vi.stubGlobal('matchMedia', matchMedia)
  return {
    matchMedia,
    setMatches(query: string, next: boolean) {
      const state = instances.get(query)
      if (!state) return
      state.matches = next
      state.listeners.forEach(listener => listener({ matches: next }))
    },
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('useMediaQuery', () => {
  it('returns true when the query matches initially', () => {
    installMatchMediaMock({
      initialMatches: { '(min-width: 768px)': true },
    })
    const { result } = renderHook(() =>
      useMediaQuery('(min-width: 768px)'),
    )
    expect(result.current).toBe(true)
  })

  it('returns false when the query does not match initially', () => {
    installMatchMediaMock()
    const { result } = renderHook(() =>
      useMediaQuery('(min-width: 768px)'),
    )
    expect(result.current).toBe(false)
  })

  it('updates when the query starts and stops matching', () => {
    const mock = installMatchMediaMock()
    const { result } = renderHook(() =>
      useMediaQuery('(min-width: 768px)'),
    )
    expect(result.current).toBe(false)
    act(() => {
      mock.setMatches('(min-width: 768px)', true)
    })
    expect(result.current).toBe(true)
    act(() => {
      mock.setMatches('(min-width: 768px)', false)
    })
    expect(result.current).toBe(false)
  })

  it('re-subscribes when the query changes', () => {
    const mock = installMatchMediaMock()
    const { result, rerender } = renderHook(
      ({ query }) => useMediaQuery(query),
      { initialProps: { query: '(min-width: 768px)' } },
    )
    act(() => {
      mock.setMatches('(min-width: 768px)', true)
    })
    expect(result.current).toBe(true)
    rerender({ query: '(min-width: 1024px)' })
    expect(result.current).toBe(false)
    act(() => {
      mock.setMatches('(min-width: 768px)', false)
    })
    expect(result.current).toBe(false)
    act(() => {
      mock.setMatches('(min-width: 1024px)', true)
    })
    expect(result.current).toBe(true)
  })

  it('removes the listener on unmount', () => {
    const mock = installMatchMediaMock()
    const { unmount } = renderHook(() =>
      useMediaQuery('(min-width: 768px)'),
    )
    unmount()
    // The hook calls matchMedia twice (once for the initial state, once
    // in the effect); the effect's list is the one with the listener.
    const results = mock.matchMedia.mock.results
    const mql = results[results.length - 1].value as {
      removeEventListener: ReturnType<typeof vi.fn>
    }
    expect(mql.removeEventListener).toHaveBeenCalledWith(
      'change',
      expect.any(Function),
    )
  })

  it('falls back to addListener when addEventListener is missing', () => {
    const mock = installMatchMediaMock({ legacy: true })
    const { result, unmount } = renderHook(() =>
      useMediaQuery('(min-width: 768px)'),
    )
    act(() => {
      mock.setMatches('(min-width: 768px)', true)
    })
    expect(result.current).toBe(true)
    unmount()
    const results = mock.matchMedia.mock.results
    const mql = results[results.length - 1].value as {
      removeListener: ReturnType<typeof vi.fn>
    }
    expect(mql.removeListener).toHaveBeenCalledWith(expect.any(Function))
  })

  it('returns false when matchMedia is unavailable', () => {
    const { result } = renderHook(() =>
      useMediaQuery('(min-width: 768px)'),
    )
    expect(result.current).toBe(false)
  })
})
