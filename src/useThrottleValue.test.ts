import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useThrottleValue } from './useThrottleValue'

describe('useThrottleValue', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('returns the initial value immediately', () => {
    const { result } = renderHook(() => useThrottleValue(1, 300))
    expect(result.current).toBe(1)
  })

  it('defaults to leading + trailing: first change immediate, latest held change at window end', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useThrottleValue(value, 300),
      { initialProps: { value: 1 } },
    )
    rerender({ value: 2 })
    expect(result.current).toBe(2)
    rerender({ value: 3 })
    rerender({ value: 4 })
    expect(result.current).toBe(2)
    act(() => {
      vi.advanceTimersByTime(300)
    })
    expect(result.current).toBe(4)
  })

  it('leading only: changes inside a window are dropped', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useThrottleValue(value, 300, { trailing: false }),
      { initialProps: { value: 1 } },
    )
    rerender({ value: 2 })
    expect(result.current).toBe(2)
    rerender({ value: 3 })
    act(() => {
      vi.advanceTimersByTime(300)
    })
    expect(result.current).toBe(2)
    // Window closed: the next change applies immediately again.
    rerender({ value: 4 })
    expect(result.current).toBe(4)
  })

  it('trailing only: the first change is held until the delay ends', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useThrottleValue(value, 300, { leading: false }),
      { initialProps: { value: 1 } },
    )
    rerender({ value: 2 })
    expect(result.current).toBe(1)
    act(() => {
      vi.advanceTimersByTime(300)
    })
    expect(result.current).toBe(2)
    // The trailing update opened a new window: the next change is held.
    rerender({ value: 3 })
    expect(result.current).toBe(2)
    act(() => {
      vi.advanceTimersByTime(300)
    })
    expect(result.current).toBe(3)
  })

  it('with both edges off the value never updates', () => {
    const { result, rerender } = renderHook(
      ({ value }) =>
        useThrottleValue(value, 300, { leading: false, trailing: false }),
      { initialProps: { value: 1 } },
    )
    rerender({ value: 2 })
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(result.current).toBe(1)
  })

  it('does not update after unmount', () => {
    const { result, rerender, unmount } = renderHook(
      ({ value }) => useThrottleValue(value, 300),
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
