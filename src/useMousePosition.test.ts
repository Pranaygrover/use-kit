import { fireEvent, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useMousePosition } from './useMousePosition'

describe('useMousePosition', () => {
  it('starts at the origin', () => {
    const { result } = renderHook(() => useMousePosition())
    expect(result.current).toEqual({ x: 0, y: 0 })
  })

  it('updates on mousemove events', () => {
    const { result } = renderHook(() => useMousePosition())
    fireEvent.mouseMove(window, { clientX: 120, clientY: 80 })
    expect(result.current).toEqual({ x: 120, y: 80 })
    fireEvent.mouseMove(window, { clientX: 0, clientY: 450 })
    expect(result.current).toEqual({ x: 0, y: 450 })
  })

  it('tracks negative coordinates', () => {
    const { result } = renderHook(() => useMousePosition())
    fireEvent.mouseMove(window, { clientX: -10, clientY: -20 })
    expect(result.current).toEqual({ x: -10, y: -20 })
  })

  it('removes its listener on unmount', () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const { unmount } = renderHook(() => useMousePosition())
    unmount()
    expect(removeSpy).toHaveBeenCalledWith('mousemove', expect.any(Function))
    removeSpy.mockRestore()
  })
})
