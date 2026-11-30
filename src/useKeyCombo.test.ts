import { fireEvent, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useKeyCombo } from './useKeyCombo'

function press(...keys: string[]) {
  for (const key of keys) fireEvent.keyDown(window, { key })
}

function release(...keys: string[]) {
  for (const key of keys) fireEvent.keyUp(window, { key })
}

describe('useKeyCombo', () => {
  it('is false before any key is pressed', () => {
    const { result } = renderHook(() => useKeyCombo(['Control', 's']))
    expect(result.current).toBe(false)
  })

  it('is true only while every key in the combo is held', () => {
    const { result } = renderHook(() => useKeyCombo(['Control', 's']))
    press('Control')
    expect(result.current).toBe(false)
    press('s')
    expect(result.current).toBe(true)
    release('s')
    expect(result.current).toBe(false)
    release('Control')
    expect(result.current).toBe(false)
  })

  it('detects the combo regardless of press order', () => {
    const { result } = renderHook(() => useKeyCombo(['Shift', 'a']))
    press('a')
    expect(result.current).toBe(false)
    press('Shift')
    expect(result.current).toBe(true)
    release('a', 'Shift')
    expect(result.current).toBe(false)
  })

  it('ignores extra keys held alongside the combo', () => {
    const { result } = renderHook(() => useKeyCombo(['Control', 's']))
    press('x', 'Control', 's')
    expect(result.current).toBe(true)
    release('x', 'Control', 's')
    expect(result.current).toBe(false)
  })

  it('resets when the window loses focus', () => {
    const { result } = renderHook(() => useKeyCombo(['Control', 's']))
    press('Control', 's')
    expect(result.current).toBe(true)
    fireEvent.blur(window)
    expect(result.current).toBe(false)
  })

  it('matches single-character keys case-insensitively', () => {
    const { result } = renderHook(() => useKeyCombo(['s']))
    press('S')
    expect(result.current).toBe(true)
    release('S')
    expect(result.current).toBe(false)
  })

  it('is never true for an empty combo', () => {
    const { result } = renderHook(() => useKeyCombo([]))
    press('a')
    expect(result.current).toBe(false)
    release('a')
  })
})
