import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useCountdown } from './useCountdown'

describe('useCountdown', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('starts at the initial value and does not run by default', () => {
    const { result } = renderHook(() => useCountdown(10))
    expect(result.current[0]).toBe(10)
    expect(result.current[1].isRunning).toBe(false)
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(result.current[0]).toBe(10)
  })

  it('counts down once per second when autoStart is true', () => {
    const { result } = renderHook(() =>
      useCountdown(3, { autoStart: true }),
    )
    expect(result.current[1].isRunning).toBe(true)
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(result.current[0]).toBe(2)
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(result.current[0]).toBe(0)
  })

  it('stops at zero and is no longer running', () => {
    const { result } = renderHook(() =>
      useCountdown(2, { autoStart: true }),
    )
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(result.current[0]).toBe(0)
    expect(result.current[1].isRunning).toBe(false)
  })

  it('start and pause control the countdown', () => {
    const { result } = renderHook(() => useCountdown(10))
    act(() => {
      result.current[1].start()
    })
    expect(result.current[1].isRunning).toBe(true)
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(result.current[0]).toBe(8)
    act(() => {
      result.current[1].pause()
    })
    expect(result.current[1].isRunning).toBe(false)
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(result.current[0]).toBe(8)
    act(() => {
      result.current[1].start()
    })
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(result.current[0]).toBe(7)
  })

  it('start does nothing at zero', () => {
    const { result } = renderHook(() =>
      useCountdown(1, { autoStart: true }),
    )
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(result.current[0]).toBe(0)
    act(() => {
      result.current[1].start()
    })
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(result.current[0]).toBe(0)
    expect(result.current[1].isRunning).toBe(false)
  })

  it('reset restores the initial value and stops', () => {
    const { result } = renderHook(() =>
      useCountdown(10, { autoStart: true }),
    )
    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(result.current[0]).toBe(7)
    act(() => {
      result.current[1].reset()
    })
    expect(result.current[0]).toBe(10)
    expect(result.current[1].isRunning).toBe(false)
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(result.current[0]).toBe(10)
  })

  it('reset accepts a new value', () => {
    const { result } = renderHook(() => useCountdown(10))
    act(() => {
      result.current[1].reset(5)
    })
    expect(result.current[0]).toBe(5)
    expect(result.current[1].isRunning).toBe(false)
  })

  it('keeps the action callbacks stable across renders', () => {
    const { result, rerender } = renderHook(() => useCountdown(10))
    const first = result.current[1]
    rerender()
    expect(result.current[1].start).toBe(first.start)
    expect(result.current[1].pause).toBe(first.pause)
    expect(result.current[1].reset).toBe(first.reset)
  })

  it('clears the interval on unmount', () => {
    const { result, unmount } = renderHook(() =>
      useCountdown(10, { autoStart: true }),
    )
    unmount()
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(result.current[0]).toBe(10)
  })
})
