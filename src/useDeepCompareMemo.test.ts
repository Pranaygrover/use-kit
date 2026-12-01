import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useDeepCompareMemo } from './useDeepCompareMemo'

describe('useDeepCompareMemo', () => {
  it('returns the same reference for a deeply equal new object', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDeepCompareMemo(value),
      { initialProps: { value: { a: 1, b: { c: 2 } } } },
    )
    const first = result.current
    rerender({ value: { a: 1, b: { c: 2 } } })
    expect(result.current).toBe(first)
  })

  it('returns a new reference when a nested value changes', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDeepCompareMemo(value),
      { initialProps: { value: { a: 1, b: { c: 2 } } } },
    )
    const first = result.current
    rerender({ value: { a: 1, b: { c: 3 } } })
    expect(result.current).not.toBe(first)
    expect(result.current).toEqual({ a: 1, b: { c: 3 } })
  })

  it('detects added and removed keys', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDeepCompareMemo(value),
      { initialProps: { value: { a: 1 } as Record<string, number> } },
    )
    const first = result.current
    rerender({ value: { a: 1, b: 2 } })
    expect(result.current).not.toBe(first)
    rerender({ value: { a: 1 } })
    expect(result.current).toEqual({ a: 1 })
  })

  it('compares arrays element by element', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDeepCompareMemo(value),
      { initialProps: { value: [1, { x: 2 }] } },
    )
    const first = result.current
    rerender({ value: [1, { x: 2 }] })
    expect(result.current).toBe(first)
    rerender({ value: [1, { x: 3 }] })
    expect(result.current).not.toBe(first)
    rerender({ value: [1] })
    expect(result.current).toEqual([1])
  })

  it('handles primitives and NaN', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDeepCompareMemo(value),
      { initialProps: { value: 1 } },
    )
    rerender({ value: 1 })
    expect(result.current).toBe(1)
    rerender({ value: 2 })
    expect(result.current).toBe(2)

    const nan = renderHook(({ value }) => useDeepCompareMemo(value), {
      initialProps: { value: Number.NaN },
    })
    nan.rerender({ value: Number.NaN })
    expect(nan.result.current).toBeNaN()
  })

  it('compares Dates by time, not by reference', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDeepCompareMemo(value),
      { initialProps: { value: new Date('2026-11-30T10:00:00Z') } },
    )
    const first = result.current
    rerender({ value: new Date('2026-11-30T10:00:00Z') })
    expect(result.current).toBe(first)
    rerender({ value: new Date('2026-12-01T10:00:00Z') })
    expect(result.current).not.toBe(first)
  })

  it('keeps the first reference when values stay equal across many renders', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDeepCompareMemo(value),
      { initialProps: { value: { filter: 'all', page: 1 } } },
    )
    const first = result.current
    rerender({ value: { filter: 'all', page: 1 } })
    rerender({ value: { filter: 'all', page: 1 } })
    expect(result.current).toBe(first)
  })
})
