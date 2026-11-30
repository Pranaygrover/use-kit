import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useSet } from './useSet'

describe('useSet', () => {
  it('starts empty by default', () => {
    const { result } = renderHook(() => useSet<number>())
    expect(result.current[0].size).toBe(0)
    expect(result.current[1].size).toBe(0)
    expect(result.current[1].isEmpty).toBe(true)
    expect(result.current[1].has(1)).toBe(false)
  })

  it('starts with the given initial items, deduplicated', () => {
    const { result } = renderHook(() => useSet([1, 2, 2, 3]))
    expect([...result.current[0]]).toEqual([1, 2, 3])
    expect(result.current[1].size).toBe(3)
    expect(result.current[1].isEmpty).toBe(false)
  })

  it('adds items and never duplicates them', () => {
    const { result } = renderHook(() => useSet<number>())
    act(() => result.current[1].add(1))
    act(() => result.current[1].add(2))
    act(() => result.current[1].add(1))
    expect([...result.current[0]]).toEqual([1, 2])
    expect(result.current[1].size).toBe(2)
  })

  it('returns a new Set instance on mutation', () => {
    const { result } = renderHook(() => useSet<number>())
    const before = result.current[0]
    act(() => result.current[1].add(1))
    expect(result.current[0]).not.toBe(before)
    expect(result.current[0].has(1)).toBe(true)
  })

  it('deletes items', () => {
    const { result } = renderHook(() => useSet(['a', 'b']))
    act(() => result.current[1].delete('a'))
    expect([...result.current[0]]).toEqual(['b'])
    expect(result.current[1].has('a')).toBe(false)
  })

  it('delete is a no-op for an absent item', () => {
    const { result } = renderHook(() => useSet(['a']))
    const before = result.current[0]
    act(() => result.current[1].delete('z'))
    expect(result.current[0]).toBe(before)
  })

  it('has reports membership', () => {
    const { result } = renderHook(() => useSet(['a']))
    expect(result.current[1].has('a')).toBe(true)
    expect(result.current[1].has('b')).toBe(false)
    act(() => result.current[1].add('b'))
    expect(result.current[1].has('b')).toBe(true)
  })

  it('toggles membership', () => {
    const { result } = renderHook(() => useSet<number>())
    act(() => result.current[1].toggle(1))
    expect(result.current[1].has(1)).toBe(true)
    act(() => result.current[1].toggle(1))
    expect(result.current[1].has(1)).toBe(false)
    expect(result.current[1].isEmpty).toBe(true)
  })

  it('clears every item', () => {
    const { result } = renderHook(() => useSet([1, 2, 3]))
    act(() => result.current[1].clear())
    expect(result.current[0].size).toBe(0)
    expect(result.current[1].isEmpty).toBe(true)
  })

  it('resets to the initial items', () => {
    const { result } = renderHook(() => useSet(['a', 'b']))
    act(() => result.current[1].add('c'))
    act(() => result.current[1].delete('a'))
    expect([...result.current[0]]).toEqual(['b', 'c'])
    act(() => result.current[1].reset())
    expect([...result.current[0]]).toEqual(['a', 'b'])
  })

  it('keeps the action functions stable across rerenders', () => {
    const { result, rerender } = renderHook(() => useSet<number>())
    const first = result.current[1]
    rerender()
    const second = result.current[1]
    expect(second.add).toBe(first.add)
    expect(second.delete).toBe(first.delete)
    expect(second.has).toBe(first.has)
    expect(second.toggle).toBe(first.toggle)
    expect(second.clear).toBe(first.clear)
    expect(second.reset).toBe(first.reset)
  })
})
