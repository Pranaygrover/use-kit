import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useOnlineStatus } from './useOnlineStatus'

const onlineDescriptor = Object.getOwnPropertyDescriptor(
  window.navigator,
  'onLine',
)

function setOnline(value: boolean) {
  Object.defineProperty(window.navigator, 'onLine', {
    configurable: true,
    value,
  })
}

function goOnline() {
  act(() => {
    window.dispatchEvent(new Event('online'))
  })
}

function goOffline() {
  act(() => {
    window.dispatchEvent(new Event('offline'))
  })
}

afterEach(() => {
  if (onlineDescriptor) {
    Object.defineProperty(window.navigator, 'onLine', onlineDescriptor)
  } else {
    delete (window.navigator as unknown as Record<string, unknown>).onLine
  }
  vi.restoreAllMocks()
})

describe('useOnlineStatus', () => {
  it('returns true when the browser starts online', () => {
    setOnline(true)
    const { result } = renderHook(() => useOnlineStatus())
    expect(result.current).toBe(true)
  })

  it('returns false when the browser starts offline', () => {
    setOnline(false)
    const { result } = renderHook(() => useOnlineStatus())
    expect(result.current).toBe(false)
  })

  it('updates when the browser goes offline and back online', () => {
    setOnline(true)
    const { result } = renderHook(() => useOnlineStatus())
    expect(result.current).toBe(true)
    goOffline()
    expect(result.current).toBe(false)
    goOnline()
    expect(result.current).toBe(true)
  })

  it('removes both listeners on unmount', () => {
    const removeEventListener = vi.spyOn(window, 'removeEventListener')
    const { unmount } = renderHook(() => useOnlineStatus())
    unmount()
    expect(removeEventListener).toHaveBeenCalledWith(
      'online',
      expect.any(Function),
    )
    expect(removeEventListener).toHaveBeenCalledWith(
      'offline',
      expect.any(Function),
    )
  })
})
