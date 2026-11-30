import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useUndo } from './useUndo'

describe('useUndo', () => {
  it('starts at the initial value with empty stacks', () => {
    const { result } = renderHook(() => useUndo(0))
    expect(result.current[0]).toBe(0)
    expect(result.current[1].canUndo).toBe(false)
    expect(result.current[1].canRedo).toBe(false)
  })

  it('set updates the value and enables undo', () => {
    const { result } = renderHook(() => useUndo(0))
    act(() => result.current[1].set(1))
    expect(result.current[0]).toBe(1)
    expect(result.current[1].canUndo).toBe(true)
    expect(result.current[1].canRedo).toBe(false)
  })

  it('undo steps back through history and redo steps forward', () => {
    const { result } = renderHook(() => useUndo(0))
    act(() => result.current[1].set(1))
    act(() => result.current[1].set(2))
    act(() => result.current[1].undo())
    expect(result.current[0]).toBe(1)
    expect(result.current[1].canUndo).toBe(true)
    expect(result.current[1].canRedo).toBe(true)
    act(() => result.current[1].undo())
    expect(result.current[0]).toBe(0)
    expect(result.current[1].canUndo).toBe(false)
    act(() => result.current[1].redo())
    expect(result.current[0]).toBe(1)
    act(() => result.current[1].redo())
    expect(result.current[0]).toBe(2)
    expect(result.current[1].canRedo).toBe(false)
  })

  it('undo and redo are no-ops at the ends of history', () => {
    const { result } = renderHook(() => useUndo('a'))
    act(() => result.current[1].undo())
    expect(result.current[0]).toBe('a')
    act(() => result.current[1].redo())
    expect(result.current[0]).toBe('a')
  })

  it('set clears the redo stack', () => {
    const { result } = renderHook(() => useUndo(0))
    act(() => result.current[1].set(1))
    act(() => result.current[1].set(2))
    act(() => result.current[1].undo())
    expect(result.current[1].canRedo).toBe(true)
    act(() => result.current[1].set(3))
    expect(result.current[0]).toBe(3)
    expect(result.current[1].canRedo).toBe(false)
    act(() => result.current[1].redo())
    expect(result.current[0]).toBe(3)
  })

  it('accepts a functional updater', () => {
    const { result } = renderHook(() => useUndo(1))
    act(() => result.current[1].set(prev => prev + 1))
    expect(result.current[0]).toBe(2)
    act(() => result.current[1].undo())
    expect(result.current[0]).toBe(1)
  })

  it('setting the same value does not add to history', () => {
    const { result } = renderHook(() => useUndo(1))
    act(() => result.current[1].set(1))
    expect(result.current[1].canUndo).toBe(false)
  })

  it('reset restores the initial value and clears history', () => {
    const { result } = renderHook(() => useUndo(0))
    act(() => result.current[1].set(1))
    act(() => result.current[1].set(2))
    act(() => result.current[1].reset())
    expect(result.current[0]).toBe(0)
    expect(result.current[1].canUndo).toBe(false)
    expect(result.current[1].canRedo).toBe(false)
  })

  it('caps history at the limit', () => {
    const { result } = renderHook(() => useUndo(0, 2))
    act(() => result.current[1].set(1))
    act(() => result.current[1].set(2))
    act(() => result.current[1].set(3))
    act(() => result.current[1].undo())
    expect(result.current[0]).toBe(2)
    act(() => result.current[1].undo())
    expect(result.current[0]).toBe(1)
    // The oldest entry (0) fell off the capped stack.
    expect(result.current[1].canUndo).toBe(false)
  })

  it('keeps the actions object stable across rerenders', () => {
    const { result, rerender } = renderHook(() => useUndo(0))
    const actions = result.current[1]
    rerender()
    expect(result.current[1]).toBe(actions)
  })
})
