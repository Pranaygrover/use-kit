import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useQueue } from './useQueue'

describe('useQueue', () => {
  it('starts empty by default', () => {
    const { result } = renderHook(() => useQueue<number>())
    const [items, actions] = result.current
    expect(items).toEqual([])
    expect(actions.size).toBe(0)
    expect(actions.isEmpty).toBe(true)
  })

  it('starts with the given initial items', () => {
    const { result } = renderHook(() => useQueue(['a', 'b']))
    expect(result.current[0]).toEqual(['a', 'b'])
    expect(result.current[1].size).toBe(2)
    expect(result.current[1].isEmpty).toBe(false)
  })

  it('enqueues to the back in order', () => {
    const { result } = renderHook(() => useQueue<number>())
    act(() => result.current[1].enqueue(1))
    act(() => result.current[1].enqueue(2))
    act(() => result.current[1].enqueue(3))
    expect(result.current[0]).toEqual([1, 2, 3])
    expect(result.current[1].size).toBe(3)
  })

  it('dequeues from the front and returns the removed item', () => {
    const { result } = renderHook(() => useQueue(['a', 'b', 'c']))
    let removed: string | undefined
    act(() => {
      removed = result.current[1].dequeue()
    })
    expect(removed).toBe('a')
    expect(result.current[0]).toEqual(['b', 'c'])
    act(() => {
      removed = result.current[1].dequeue()
    })
    expect(removed).toBe('b')
    expect(result.current[0]).toEqual(['c'])
  })

  it('dequeue returns undefined when empty and stays empty', () => {
    const { result } = renderHook(() => useQueue<number>())
    let removed: number | undefined = 99
    act(() => {
      removed = result.current[1].dequeue()
    })
    expect(removed).toBeUndefined()
    expect(result.current[0]).toEqual([])
    expect(result.current[1].isEmpty).toBe(true)
  })

  it('peek returns the front item without removing it', () => {
    const { result } = renderHook(() => useQueue(['a', 'b']))
    expect(result.current[1].peek()).toBe('a')
    expect(result.current[0]).toEqual(['a', 'b'])
  })

  it('peek returns undefined when empty', () => {
    const { result } = renderHook(() => useQueue<number>())
    expect(result.current[1].peek()).toBeUndefined()
  })

  it('clear removes every item', () => {
    const { result } = renderHook(() => useQueue([1, 2, 3]))
    act(() => result.current[1].clear())
    expect(result.current[0]).toEqual([])
    expect(result.current[1].size).toBe(0)
    expect(result.current[1].isEmpty).toBe(true)
  })

  it('keeps the action functions stable across rerenders', () => {
    const { result, rerender } = renderHook(() => useQueue<number>())
    const first = result.current[1]
    rerender()
    const second = result.current[1]
    expect(second.enqueue).toBe(first.enqueue)
    expect(second.dequeue).toBe(first.dequeue)
    expect(second.peek).toBe(first.peek)
    expect(second.clear).toBe(first.clear)
  })
})
