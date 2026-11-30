import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useBoolean } from './useBoolean'

describe('useBoolean', () => {
  it('defaults to false', () => {
    const { result } = renderHook(() => useBoolean())
    expect(result.current.value).toBe(false)
  })

  it('uses the given initial value', () => {
    const { result } = renderHook(() => useBoolean(true))
    expect(result.current.value).toBe(true)
  })

  it('toggle flips the value', () => {
    const { result } = renderHook(() => useBoolean(false))
    act(() => result.current.toggle())
    expect(result.current.value).toBe(true)
    act(() => result.current.toggle())
    expect(result.current.value).toBe(false)
  })

  it('setTrue and setFalse set the value', () => {
    const { result } = renderHook(() => useBoolean(false))
    act(() => result.current.setTrue())
    expect(result.current.value).toBe(true)
    act(() => result.current.setFalse())
    expect(result.current.value).toBe(false)
  })

  it('setValue sets an explicit value', () => {
    const { result } = renderHook(() => useBoolean(false))
    act(() => result.current.setValue(true))
    expect(result.current.value).toBe(true)
  })

  it('keeps the callbacks stable across renders', () => {
    const { result, rerender } = renderHook(() => useBoolean(false))
    const first = result.current
    rerender()
    expect(result.current.toggle).toBe(first.toggle)
    expect(result.current.setTrue).toBe(first.setTrue)
    expect(result.current.setFalse).toBe(first.setFalse)
    expect(result.current.setValue).toBe(first.setValue)
  })
})
