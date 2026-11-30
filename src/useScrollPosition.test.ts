import { fireEvent, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useScrollPosition } from './useScrollPosition'

afterEach(() => {
  // jsdom defines scrollX/scrollY as own properties on window, so deleting
  // them would leave `undefined` — restore them to 0 instead.
  Object.defineProperty(window, 'scrollX', { value: 0, configurable: true })
  Object.defineProperty(window, 'scrollY', { value: 0, configurable: true })
})

function mockScroll(x: number, y: number) {
  Object.defineProperty(window, 'scrollX', { value: x, configurable: true })
  Object.defineProperty(window, 'scrollY', { value: y, configurable: true })
}

describe('useScrollPosition', () => {
  it('starts at the top-left corner', () => {
    const { result } = renderHook(() => useScrollPosition())
    expect(result.current).toEqual({ x: 0, y: 0 })
  })

  it('reads a scrolled position at mount', () => {
    mockScroll(40, 120)
    const { result } = renderHook(() => useScrollPosition())
    expect(result.current).toEqual({ x: 40, y: 120 })
  })

  it('updates on scroll events', () => {
    const { result } = renderHook(() => useScrollPosition())
    expect(result.current).toEqual({ x: 0, y: 0 })
    mockScroll(0, 300)
    fireEvent.scroll(window)
    expect(result.current).toEqual({ x: 0, y: 300 })
    mockScroll(150, 300)
    fireEvent.scroll(window)
    expect(result.current).toEqual({ x: 150, y: 300 })
  })

  it('removes its listener on unmount', () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const { unmount } = renderHook(() => useScrollPosition())
    unmount()
    expect(removeSpy).toHaveBeenCalledWith('scroll', expect.any(Function))
    removeSpy.mockRestore()
  })
})
