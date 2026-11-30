import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useTimeout } from './useTimeout'

describe('useTimeout', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('calls the callback once after the delay', () => {
    const callback = vi.fn()
    renderHook(() => useTimeout(callback, 1000))
    expect(callback).not.toHaveBeenCalled()
    act(() => {
      vi.advanceTimersByTime(999)
    })
    expect(callback).not.toHaveBeenCalled()
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(callback).toHaveBeenCalledTimes(1)
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(callback).toHaveBeenCalledTimes(1)
  })

  it('does nothing while the delay is null', () => {
    const callback = vi.fn()
    renderHook(() => useTimeout(callback, null))
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(callback).not.toHaveBeenCalled()
  })

  it('restarts the timer when the delay changes', () => {
    const callback = vi.fn()
    const { rerender } = renderHook(
      ({ delay }) => useTimeout(callback, delay),
      { initialProps: { delay: 1000 as number | null } },
    )
    act(() => {
      vi.advanceTimersByTime(500)
    })
    rerender({ delay: 2000 })
    act(() => {
      vi.advanceTimersByTime(1500)
    })
    expect(callback).not.toHaveBeenCalled()
    act(() => {
      vi.advanceTimersByTime(500)
    })
    expect(callback).toHaveBeenCalledTimes(1)
  })

  it('cancels the timer when the delay becomes null', () => {
    const callback = vi.fn()
    const { rerender } = renderHook(
      ({ delay }) => useTimeout(callback, delay),
      { initialProps: { delay: 1000 as number | null } },
    )
    act(() => {
      vi.advanceTimersByTime(500)
    })
    rerender({ delay: null })
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(callback).not.toHaveBeenCalled()
  })

  it('always calls the latest callback', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { rerender } = renderHook(
      ({ callback }) => useTimeout(callback, 1000),
      { initialProps: { callback: first } },
    )
    rerender({ callback: second })
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('stops on unmount', () => {
    const callback = vi.fn()
    const { unmount } = renderHook(() => useTimeout(callback, 1000))
    unmount()
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(callback).not.toHaveBeenCalled()
  })
})
