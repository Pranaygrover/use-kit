import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useIsMounted } from './useIsMounted'

describe('useIsMounted', () => {
  it('returns true while mounted', () => {
    const { result } = renderHook(() => useIsMounted())
    expect(result.current()).toBe(true)
  })

  it('returns false after unmount', () => {
    const { result, unmount } = renderHook(() => useIsMounted())
    const isMounted = result.current
    expect(isMounted()).toBe(true)
    unmount()
    expect(isMounted()).toBe(false)
  })

  it('keeps the callback stable across rerenders', () => {
    const { result, rerender } = renderHook(() => useIsMounted())
    const first = result.current
    rerender()
    expect(result.current).toBe(first)
    expect(result.current()).toBe(true)
  })
})
