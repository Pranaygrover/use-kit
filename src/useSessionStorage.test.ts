import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { useSessionStorage } from './useSessionStorage'

describe('useSessionStorage', () => {
  beforeEach(() => window.sessionStorage.clear())

  it('returns the initial value when nothing is stored', () => {
    const { result } = renderHook(() => useSessionStorage('step', 1))
    expect(result.current[0]).toBe(1)
  })

  it('reads an existing stored value', () => {
    window.sessionStorage.setItem('count', JSON.stringify(42))
    const { result } = renderHook(() => useSessionStorage('count', 0))
    expect(result.current[0]).toBe(42)
  })

  it('writes the value to sessionStorage when set', () => {
    const { result } = renderHook(() => useSessionStorage('name', 'a'))
    act(() => result.current[1]('b'))
    expect(result.current[0]).toBe('b')
    expect(JSON.parse(window.sessionStorage.getItem('name')!)).toBe('b')
  })

  it('supports functional updates', () => {
    const { result } = renderHook(() => useSessionStorage('n', 1))
    act(() => result.current[1](prev => prev + 1))
    expect(result.current[0]).toBe(2)
  })

  it('removeValue clears storage and resets to the initial value', () => {
    const { result } = renderHook(() => useSessionStorage('k', 'init'))
    act(() => result.current[1]('changed'))
    expect(result.current[0]).toBe('changed')
    act(() => result.current[2]())
    expect(result.current[0]).toBe('init')
    expect(window.sessionStorage.getItem('k')).toBeNull()
  })

  it('falls back to the initial value for unparsable stored data', () => {
    window.sessionStorage.setItem('bad', '{not json')
    const { result } = renderHook(() => useSessionStorage('bad', 'fallback'))
    expect(result.current[0]).toBe('fallback')
  })

  it('persists across remounts', () => {
    const { result, unmount } = renderHook(() =>
      useSessionStorage('p', 'x'),
    )
    act(() => result.current[1]('y'))
    unmount()
    const { result: second } = renderHook(() => useSessionStorage('p', 'x'))
    expect(second.current[0]).toBe('y')
  })

  it('does not write to localStorage', () => {
    window.localStorage.clear()
    const { result } = renderHook(() => useSessionStorage('only', 's'))
    act(() => result.current[1]('t'))
    expect(window.localStorage.getItem('only')).toBeNull()
    expect(window.sessionStorage.getItem('only')).toBe('"t"')
  })
})
