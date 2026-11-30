import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useMap } from './useMap'

describe('useMap', () => {
  it('defaults to an empty map', () => {
    const { result } = renderHook(() => useMap<string, number>())
    expect(result.current[0].size).toBe(0)
    expect(result.current[1].isEmpty).toBe(true)
  })

  it('uses the given initial entries', () => {
    const { result } = renderHook(() =>
      useMap<string, number>([
        ['a', 1],
        ['b', 2],
      ]),
    )
    expect(result.current[0].get('a')).toBe(1)
    expect(result.current[0].get('b')).toBe(2)
    expect(result.current[1].size).toBe(2)
    expect(result.current[1].isEmpty).toBe(false)
  })

  it('set adds and updates entries', () => {
    const { result } = renderHook(() => useMap<string, number>())
    act(() => result.current[1].set('a', 1))
    expect(result.current[0].get('a')).toBe(1)
    act(() => result.current[1].set('a', 2))
    expect(result.current[0].get('a')).toBe(2)
    expect(result.current[1].size).toBe(1)
  })

  it('delete removes an entry and is a no-op when absent', () => {
    const { result } = renderHook(() =>
      useMap<string, number>([['a', 1]]),
    )
    act(() => result.current[1].delete('missing'))
    expect(result.current[1].size).toBe(1)
    act(() => result.current[1].delete('a'))
    expect(result.current[1].size).toBe(0)
    expect(result.current[1].isEmpty).toBe(true)
  })

  it('get and has read the latest map', () => {
    const { result } = renderHook(() => useMap<string, number>())
    expect(result.current[1].get('a')).toBeUndefined()
    expect(result.current[1].has('a')).toBe(false)
    act(() => result.current[1].set('a', 1))
    expect(result.current[1].get('a')).toBe(1)
    expect(result.current[1].has('a')).toBe(true)
  })

  it('clear removes every entry', () => {
    const { result } = renderHook(() =>
      useMap<string, number>([
        ['a', 1],
        ['b', 2],
      ]),
    )
    act(() => result.current[1].clear())
    expect(result.current[0].size).toBe(0)
    expect(result.current[1].isEmpty).toBe(true)
  })

  it('reset restores the initial entries', () => {
    const { result } = renderHook(() =>
      useMap<string, number>([['a', 1]]),
    )
    act(() => result.current[1].set('b', 2))
    act(() => result.current[1].delete('a'))
    expect(result.current[1].size).toBe(1)
    act(() => result.current[1].reset())
    expect(result.current[0].get('a')).toBe(1)
    expect(result.current[0].get('b')).toBeUndefined()
  })

  it('produces a new Map instance on every mutation', () => {
    const { result } = renderHook(() => useMap<string, number>())
    const first = result.current[0]
    act(() => result.current[1].set('a', 1))
    expect(result.current[0]).not.toBe(first)
  })

  it('keeps the actions object stable across renders', () => {
    const { result, rerender } = renderHook(() => useMap<string, number>())
    const first = result.current[1]
    rerender()
    expect(result.current[1]).toBe(first)
    act(() => result.current[1].set('a', 1))
    expect(result.current[1]).not.toBe(first)
  })
})
