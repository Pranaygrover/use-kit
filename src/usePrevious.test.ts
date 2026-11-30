import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { usePrevious } from './usePrevious'

describe('usePrevious', () => {
  it('returns undefined on the first render', () => {
    const { result } = renderHook(() => usePrevious(1))
    expect(result.current).toBeUndefined()
  })

  it('returns the previous value after a rerender', () => {
    const { result, rerender } = renderHook(
      ({ value }) => usePrevious(value),
      { initialProps: { value: 1 } },
    )
    rerender({ value: 2 })
    expect(result.current).toBe(1)
    rerender({ value: 3 })
    expect(result.current).toBe(2)
  })

  it('tracks objects by reference', () => {
    const first = { a: 1 }
    const second = { a: 2 }
    const { result, rerender } = renderHook(
      ({ value }) => usePrevious(value),
      { initialProps: { value: first } },
    )
    rerender({ value: second })
    expect(result.current).toBe(first)
  })
})
