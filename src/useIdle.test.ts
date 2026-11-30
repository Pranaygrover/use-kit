import { act, fireEvent, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useIdle } from './useIdle'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

describe('useIdle', () => {
  it('starts active', () => {
    const { result } = renderHook(() => useIdle(5000))
    expect(result.current).toBe(false)
  })

  it('becomes idle after the timeout with no activity', () => {
    const { result } = renderHook(() => useIdle(5000))
    advance(4999)
    expect(result.current).toBe(false)
    advance(1)
    expect(result.current).toBe(true)
  })

  it('activity resets the timer', () => {
    const { result } = renderHook(() => useIdle(5000))
    advance(4000)
    fireEvent.mouseMove(window)
    advance(4000)
    expect(result.current).toBe(false)
    advance(1000)
    expect(result.current).toBe(true)
  })

  it('becomes active again after activity while idle', () => {
    const { result } = renderHook(() => useIdle(5000))
    advance(5000)
    expect(result.current).toBe(true)
    fireEvent.keyDown(window, { key: 'a' })
    expect(result.current).toBe(false)
    advance(5000)
    expect(result.current).toBe(true)
  })

  it('respects a custom timeout', () => {
    const { result } = renderHook(() => useIdle(10_000))
    advance(5000)
    expect(result.current).toBe(false)
    advance(5000)
    expect(result.current).toBe(true)
  })

  it('restarts the timer when the timeout changes', () => {
    const { result, rerender } = renderHook(
      ({ timeout }) => useIdle(timeout),
      { initialProps: { timeout: 5000 } },
    )
    advance(4000)
    rerender({ timeout: 10_000 })
    advance(5000)
    expect(result.current).toBe(false)
    advance(5000)
    expect(result.current).toBe(true)
  })

  it('removes its listeners and clears the timer on unmount', () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const { unmount } = renderHook(() => useIdle(5000))
    unmount()
    expect(removeSpy).toHaveBeenCalledWith('mousemove', expect.any(Function))
    expect(removeSpy).toHaveBeenCalledWith('keydown', expect.any(Function))
    removeSpy.mockRestore()
    // No timer left to fire after unmount.
    expect(() => advance(10_000)).not.toThrow()
  })
})
