import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useDebouncedCallback } from './useDebouncedCallback'

describe('useDebouncedCallback', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('calls the callback after the delay with the given arguments', () => {
    const callback = vi.fn()
    const { result } = renderHook(() => useDebouncedCallback(callback, 300))
    act(() => {
      result.current('a', 1)
    })
    expect(callback).not.toHaveBeenCalled()
    act(() => {
      vi.advanceTimersByTime(299)
    })
    expect(callback).not.toHaveBeenCalled()
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(callback).toHaveBeenCalledTimes(1)
    expect(callback).toHaveBeenCalledWith('a', 1)
  })

  it('only calls once for rapid calls, with the latest arguments', () => {
    const callback = vi.fn()
    const { result } = renderHook(() => useDebouncedCallback(callback, 300))
    act(() => {
      result.current('a')
    })
    act(() => {
      vi.advanceTimersByTime(100)
    })
    act(() => {
      result.current('b')
    })
    act(() => {
      vi.advanceTimersByTime(100)
    })
    act(() => {
      result.current('c')
    })
    act(() => {
      vi.advanceTimersByTime(300)
    })
    expect(callback).toHaveBeenCalledTimes(1)
    expect(callback).toHaveBeenCalledWith('c')
  })

  it('always calls the latest callback', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { result, rerender } = renderHook(
      ({ callback }) => useDebouncedCallback(callback, 300),
      { initialProps: { callback: first } },
    )
    act(() => {
      result.current()
    })
    rerender({ callback: second })
    act(() => {
      vi.advanceTimersByTime(300)
    })
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('keeps the returned function stable across rerenders', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { result, rerender } = renderHook(
      ({ callback }) => useDebouncedCallback(callback, 300),
      { initialProps: { callback: first } },
    )
    const debounced = result.current
    rerender({ callback: second })
    expect(result.current).toBe(debounced)
  })

  it('cancels a pending call on unmount', () => {
    const callback = vi.fn()
    const { result, unmount } = renderHook(() =>
      useDebouncedCallback(callback, 300),
    )
    act(() => {
      result.current()
    })
    unmount()
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(callback).not.toHaveBeenCalled()
  })

  it('uses the updated delay after rerender', () => {
    const callback = vi.fn()
    const { result, rerender } = renderHook(
      ({ delay }) => useDebouncedCallback(callback, delay),
      { initialProps: { delay: 100 } },
    )
    rerender({ delay: 500 })
    act(() => {
      result.current()
    })
    act(() => {
      vi.advanceTimersByTime(100)
    })
    expect(callback).not.toHaveBeenCalled()
    act(() => {
      vi.advanceTimersByTime(400)
    })
    expect(callback).toHaveBeenCalledTimes(1)
  })

  it('defaults to a 300ms delay', () => {
    const callback = vi.fn()
    const { result } = renderHook(() => useDebouncedCallback(callback))
    act(() => {
      result.current()
    })
    act(() => {
      vi.advanceTimersByTime(299)
    })
    expect(callback).not.toHaveBeenCalled()
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(callback).toHaveBeenCalledTimes(1)
  })
})
