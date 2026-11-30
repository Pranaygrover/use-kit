import { fireEvent, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useKeyPress } from './useKeyPress'

describe('useKeyPress', () => {
  it('starts not pressed', () => {
    const { result } = renderHook(() => useKeyPress('Enter'))
    expect(result.current).toBe(false)
  })

  it('is true while the target key is held down', () => {
    const { result } = renderHook(() => useKeyPress('Enter'))
    fireEvent.keyDown(window, { key: 'Enter' })
    expect(result.current).toBe(true)
    fireEvent.keyUp(window, { key: 'Enter' })
    expect(result.current).toBe(false)
  })

  it('ignores a different key', () => {
    const { result } = renderHook(() => useKeyPress('Enter'))
    fireEvent.keyDown(window, { key: 'a' })
    expect(result.current).toBe(false)
    fireEvent.keyUp(window, { key: 'a' })
    expect(result.current).toBe(false)
  })

  it('a different keyup does not release the target key', () => {
    const { result } = renderHook(() => useKeyPress('Enter'))
    fireEvent.keyDown(window, { key: 'Enter' })
    expect(result.current).toBe(true)
    fireEvent.keyUp(window, { key: 'a' })
    expect(result.current).toBe(true)
    fireEvent.keyUp(window, { key: 'Enter' })
    expect(result.current).toBe(false)
  })

  it('stays pressed on repeated keydown events', () => {
    const { result } = renderHook(() => useKeyPress('Shift'))
    fireEvent.keyDown(window, { key: 'Shift' })
    fireEvent.keyDown(window, { key: 'Shift' })
    expect(result.current).toBe(true)
  })

  it('resets when the window loses focus', () => {
    const { result } = renderHook(() => useKeyPress('Enter'))
    fireEvent.keyDown(window, { key: 'Enter' })
    expect(result.current).toBe(true)
    fireEvent.blur(window)
    expect(result.current).toBe(false)
  })

  it('follows a changed target key', () => {
    const { result, rerender } = renderHook(
      ({ key }) => useKeyPress(key),
      { initialProps: { key: 'Enter' } },
    )
    rerender({ key: 'Escape' })
    fireEvent.keyDown(window, { key: 'Enter' })
    expect(result.current).toBe(false)
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(result.current).toBe(true)
  })

  it('removes its listeners on unmount', () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const { unmount } = renderHook(() => useKeyPress('Enter'))
    unmount()
    expect(removeSpy).toHaveBeenCalledWith('keydown', expect.any(Function))
    expect(removeSpy).toHaveBeenCalledWith('keyup', expect.any(Function))
    expect(removeSpy).toHaveBeenCalledWith('blur', expect.any(Function))
    removeSpy.mockRestore()
  })
})
