import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useLatest } from './useLatest'

describe('useLatest', () => {
  it('holds the initial value', () => {
    const { result } = renderHook(() => useLatest(1))
    expect(result.current.current).toBe(1)
  })

  it('updates to the latest value after a rerender', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useLatest(value),
      { initialProps: { value: 1 } },
    )
    rerender({ value: 2 })
    expect(result.current.current).toBe(2)
    rerender({ value: 3 })
    expect(result.current.current).toBe(3)
  })

  it('keeps the same ref object across rerenders', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useLatest(value),
      { initialProps: { value: 'a' } },
    )
    const ref = result.current
    rerender({ value: 'b' })
    expect(result.current).toBe(ref)
    expect(result.current.current).toBe('b')
  })

  it('tracks the latest callback without changing identity', () => {
    const first = () => 1
    const second = () => 2
    const { result, rerender } = renderHook(
      ({ fn }) => useLatest(fn),
      { initialProps: { fn: first } },
    )
    expect(result.current.current()).toBe(1)
    rerender({ fn: second })
    expect(result.current.current()).toBe(2)
    // The ref object itself never changes, only what it points to.
    expect(result.current.current).toBe(second)
  })

  it('tracks objects by reference', () => {
    const first = { a: 1 }
    const second = { a: 2 }
    const { result, rerender } = renderHook(
      ({ value }) => useLatest(value),
      { initialProps: { value: first } },
    )
    expect(result.current.current).toBe(first)
    rerender({ value: second })
    expect(result.current.current).toBe(second)
  })
})
