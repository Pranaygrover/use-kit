import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useIsClient } from './useIsClient'

describe('useIsClient', () => {
  it('is false on the first render and true after mount', () => {
    const seen: boolean[] = []
    renderHook(() => {
      const isClient = useIsClient()
      seen.push(isClient)
      return isClient
    })
    expect(seen[0]).toBe(false)
    expect(seen[seen.length - 1]).toBe(true)
  })

  it('returns true once mounted', () => {
    const { result } = renderHook(() => useIsClient())
    expect(result.current).toBe(true)
  })

  it('stays true across rerenders', () => {
    const { result, rerender } = renderHook(() => useIsClient())
    expect(result.current).toBe(true)
    rerender()
    expect(result.current).toBe(true)
    rerender()
    expect(result.current).toBe(true)
  })
})
