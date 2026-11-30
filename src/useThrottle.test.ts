import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useThrottle } from './useThrottle'

describe('useThrottle', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('returns the initial value immediately', () => {
    const { result } = renderHook(() => useThrottle(1, 300))
    expect(result.current).toBe(1)
  })

  it('applies the first change immediately (leading edge)', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useThrottle(value, 300),
      { initialProps: { value: 1 } },
    )
    rerender({ value: 2 })
    expect(result.current).toBe(2)
  })

  it('holds changes inside a window and applies the latest at its end', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useThrottle(value, 300),
      { initialProps: { value: 1 } },
    )
    rerender({ value: 2 })
    expect(result.current).toBe(2)
    rerender({ value: 3 })
    rerender({ value: 4 })
    expect(result.current).toBe(2)
    act(() => {
      vi.advanceTimersByTime(299)
    })
    expect(result.current).toBe(2)
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(result.current).toBe(4)
  })

  it('opens a new window after the trailing update', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useThrottle(value, 300),
      { initialProps: { value: 1 } },
    )
    rerender({ value: 2 })
    rerender({ value: 3 })
    act(() => {
      vi.advanceTimersByTime(300)
    })
    expect(result.current).toBe(3)
    // The trailing update opened a new window: the next change is held.
    rerender({ value: 4 })
    expect(result.current).toBe(3)
    act(() => {
      vi.advanceTimersByTime(300)
    })
    expect(result.current).toBe(4)
  })

  it('applies a change immediately once the window has fully elapsed', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useThrottle(value, 300),
      { initialProps: { value: 1 } },
    )
    rerender({ value: 2 })
    act(() => {
      vi.advanceTimersByTime(300)
    })
    expect(result.current).toBe(2)
    rerender({ value: 3 })
    expect(result.current).toBe(3)
  })

  it('does not update after unmount', () => {
    const { result, rerender, unmount } = renderHook(
      ({ value }) => useThrottle(value, 300),
      { initialProps: { value: 1 } },
    )
    rerender({ value: 2 })
    rerender({ value: 3 })
    unmount()
    expect(() => {
      act(() => {
        vi.advanceTimersByTime(1000)
      })
    }).not.toThrow()
    expect(result.current).toBe(2)
  })
})
