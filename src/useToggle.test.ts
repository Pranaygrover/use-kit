import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useToggle } from './useToggle'

describe('useToggle', () => {
  it('defaults to false', () => {
    const { result } = renderHook(() => useToggle())
    expect(result.current[0]).toBe(false)
  })

  it('uses the given initial value', () => {
    const { result } = renderHook(() => useToggle(true))
    expect(result.current[0]).toBe(true)
  })

  it('toggle flips the value', () => {
    const { result } = renderHook(() => useToggle(false))
    act(() => result.current[1].toggle())
    expect(result.current[0]).toBe(true)
    act(() => result.current[1].toggle())
    expect(result.current[0]).toBe(false)
  })

  it('setTrue and setFalse set the value', () => {
    const { result } = renderHook(() => useToggle(false))
    act(() => result.current[1].setTrue())
    expect(result.current[0]).toBe(true)
    act(() => result.current[1].setFalse())
    expect(result.current[0]).toBe(false)
  })

  it('setValue sets an explicit value', () => {
    const { result } = renderHook(() => useToggle(false))
    act(() => result.current[1].setValue(true))
    expect(result.current[0]).toBe(true)
  })

  it('keeps the actions object stable across renders', () => {
    const { result, rerender } = renderHook(() => useToggle(false))
    const first = result.current[1]
    rerender()
    expect(result.current[1]).toBe(first)
  })
})
