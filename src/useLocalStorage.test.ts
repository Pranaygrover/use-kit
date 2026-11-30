import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { useLocalStorage } from './useLocalStorage'

describe('useLocalStorage', () => {
  beforeEach(() => window.localStorage.clear())

  it('returns the initial value when nothing is stored', () => {
    const { result } = renderHook(() => useLocalStorage('theme', 'light'))
    expect(result.current[0]).toBe('light')
  })

  it('reads an existing stored value', () => {
    window.localStorage.setItem('count', JSON.stringify(42))
    const { result } = renderHook(() => useLocalStorage('count', 0))
    expect(result.current[0]).toBe(42)
  })

  it('writes the value to localStorage when set', () => {
    const { result } = renderHook(() => useLocalStorage('name', 'a'))
    act(() => result.current[1]('b'))
    expect(result.current[0]).toBe('b')
    expect(JSON.parse(window.localStorage.getItem('name')!)).toBe('b')
  })

  it('supports functional updates', () => {
    const { result } = renderHook(() => useLocalStorage('n', 1))
    act(() => result.current[1](prev => prev + 1))
    expect(result.current[0]).toBe(2)
  })

  it('removeValue clears storage and resets to the initial value', () => {
    const { result } = renderHook(() => useLocalStorage('k', 'init'))
    act(() => result.current[1]('changed'))
    expect(result.current[0]).toBe('changed')
    act(() => result.current[2]())
    expect(result.current[0]).toBe('init')
    expect(window.localStorage.getItem('k')).toBeNull()
  })

  it('falls back to the initial value for unparsable stored data', () => {
    window.localStorage.setItem('bad', '{not json')
    const { result } = renderHook(() => useLocalStorage('bad', 'fallback'))
    expect(result.current[0]).toBe('fallback')
  })

  it('persists across remounts', () => {
    const { result, unmount } = renderHook(() =>
      useLocalStorage('p', 'x'),
    )
    act(() => result.current[1]('y'))
    unmount()
    const { result: second } = renderHook(() => useLocalStorage('p', 'x'))
    expect(second.current[0]).toBe('y')
  })
})
