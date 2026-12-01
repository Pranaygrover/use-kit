import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useIsFirstRender } from './useIsFirstRender'

describe('useIsFirstRender', () => {
  it('returns true on the first render', () => {
    const { result } = renderHook(() => useIsFirstRender())
    expect(result.current).toBe(true)
  })

  it('returns false on the second render', () => {
    const { result, rerender } = renderHook(() => useIsFirstRender())
    expect(result.current).toBe(true)
    rerender()
    expect(result.current).toBe(false)
  })

  it('stays false across many rerenders', () => {
    const { result, rerender } = renderHook(() => useIsFirstRender())
    rerender()
    rerender()
    rerender()
    expect(result.current).toBe(false)
  })

  it('is independent per hook instance', () => {
    const { result: first } = renderHook(() => useIsFirstRender())
    const { result: second, rerender } = renderHook(() =>
      useIsFirstRender(),
    )
    expect(first.current).toBe(true)
    expect(second.current).toBe(true)
    rerender()
    expect(first.current).toBe(true)
    expect(second.current).toBe(false)
  })
})
