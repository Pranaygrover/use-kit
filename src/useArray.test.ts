import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useArray } from './useArray'

describe('useArray', () => {
  it('starts empty by default', () => {
    const { result } = renderHook(() => useArray<number>())
    expect(result.current[0]).toEqual([])
    expect(result.current[1].length).toBe(0)
    expect(result.current[1].isEmpty).toBe(true)
  })

  it('starts with the given initial items', () => {
    const { result } = renderHook(() => useArray(['a', 'b']))
    expect(result.current[0]).toEqual(['a', 'b'])
    expect(result.current[1].length).toBe(2)
    expect(result.current[1].isEmpty).toBe(false)
  })

  it('pushes items to the end in order', () => {
    const { result } = renderHook(() => useArray<number>())
    act(() => result.current[1].push(1))
    act(() => result.current[1].push(2))
    expect(result.current[0]).toEqual([1, 2])
  })

  it('pops the last item and returns it', () => {
    const { result } = renderHook(() => useArray(['a', 'b', 'c']))
    let removed: string | undefined
    act(() => {
      removed = result.current[1].pop()
    })
    expect(removed).toBe('c')
    expect(result.current[0]).toEqual(['a', 'b'])
  })

  it('pop returns undefined when empty and stays empty', () => {
    const { result } = renderHook(() => useArray<number>())
    let removed: number | undefined = 99
    act(() => {
      removed = result.current[1].pop()
    })
    expect(removed).toBeUndefined()
    expect(result.current[0]).toEqual([])
  })

  it('removes the item at an index', () => {
    const { result } = renderHook(() => useArray(['a', 'b', 'c']))
    act(() => result.current[1].removeAt(1))
    expect(result.current[0]).toEqual(['a', 'c'])
  })

  it('ignores removeAt for an out-of-range index', () => {
    const { result } = renderHook(() => useArray(['a', 'b']))
    act(() => result.current[1].removeAt(5))
    act(() => result.current[1].removeAt(-1))
    expect(result.current[0]).toEqual(['a', 'b'])
  })

  it('inserts an item at an index', () => {
    const { result } = renderHook(() => useArray(['a', 'c']))
    act(() => result.current[1].insertAt(1, 'b'))
    expect(result.current[0]).toEqual(['a', 'b', 'c'])
  })

  it('clamps insertAt to the start and end of the array', () => {
    const { result } = renderHook(() => useArray(['b']))
    act(() => result.current[1].insertAt(-5, 'a'))
    act(() => result.current[1].insertAt(99, 'c'))
    expect(result.current[0]).toEqual(['a', 'b', 'c'])
  })

  it('updates the item at an index', () => {
    const { result } = renderHook(() => useArray(['a', 'b', 'c']))
    act(() => result.current[1].updateAt(1, 'B'))
    expect(result.current[0]).toEqual(['a', 'B', 'c'])
  })

  it('ignores updateAt for an out-of-range index', () => {
    const { result } = renderHook(() => useArray(['a']))
    act(() => result.current[1].updateAt(3, 'x'))
    expect(result.current[0]).toEqual(['a'])
  })

  it('clears every item', () => {
    const { result } = renderHook(() => useArray([1, 2, 3]))
    act(() => result.current[1].clear())
    expect(result.current[0]).toEqual([])
    expect(result.current[1].isEmpty).toBe(true)
  })

  it('resets to the initial items', () => {
    const { result } = renderHook(() => useArray(['a', 'b']))
    act(() => result.current[1].push('c'))
    act(() => result.current[1].removeAt(0))
    expect(result.current[0]).toEqual(['b', 'c'])
    act(() => result.current[1].reset())
    expect(result.current[0]).toEqual(['a', 'b'])
  })

  it('keeps the action functions stable across rerenders', () => {
    const { result, rerender } = renderHook(() => useArray<number>())
    const first = result.current[1]
    rerender()
    const second = result.current[1]
    expect(second.push).toBe(first.push)
    expect(second.pop).toBe(first.pop)
    expect(second.removeAt).toBe(first.removeAt)
    expect(second.insertAt).toBe(first.insertAt)
    expect(second.updateAt).toBe(first.updateAt)
    expect(second.clear).toBe(first.clear)
    expect(second.reset).toBe(first.reset)
  })
})
