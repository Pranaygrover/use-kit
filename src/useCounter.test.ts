import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useCounter } from './useCounter'

describe('useCounter', () => {
  it('starts at 0 by default', () => {
    const { result } = renderHook(() => useCounter())
    expect(result.current[0]).toBe(0)
    expect(result.current[1].initialValue).toBe(0)
  })

  it('starts at the given initial value', () => {
    const { result } = renderHook(() => useCounter(5))
    expect(result.current[0]).toBe(5)
  })

  it('increments by 1 by default', () => {
    const { result } = renderHook(() => useCounter(0))
    act(() => result.current[1].increment())
    expect(result.current[0]).toBe(1)
    act(() => result.current[1].increment())
    expect(result.current[0]).toBe(2)
  })

  it('increments and decrements by a custom step', () => {
    const { result } = renderHook(() => useCounter(10))
    act(() => result.current[1].increment(5))
    expect(result.current[0]).toBe(15)
    act(() => result.current[1].decrement(3))
    expect(result.current[0]).toBe(12)
  })

  it('decrements by 1 by default', () => {
    const { result } = renderHook(() => useCounter(3))
    act(() => result.current[1].decrement())
    expect(result.current[0]).toBe(2)
  })

  it('sets the count to an explicit value', () => {
    const { result } = renderHook(() => useCounter(0))
    act(() => result.current[1].set(42))
    expect(result.current[0]).toBe(42)
  })

  it('resets to the initial value', () => {
    const { result } = renderHook(() => useCounter(7))
    act(() => result.current[1].increment(10))
    expect(result.current[0]).toBe(17)
    act(() => result.current[1].reset())
    expect(result.current[0]).toBe(7)
  })

  it('clamps the initial value and updates to min and max', () => {
    const { result } = renderHook(() => useCounter(100, { min: 0, max: 10 }))
    expect(result.current[0]).toBe(10)
    act(() => result.current[1].increment(5))
    expect(result.current[0]).toBe(10)
    act(() => result.current[1].decrement(100))
    expect(result.current[0]).toBe(0)
    act(() => result.current[1].set(-5))
    expect(result.current[0]).toBe(0)
  })

  it('keeps the action functions stable across rerenders', () => {
    const { result, rerender } = renderHook(() => useCounter(0))
    const first = result.current[1]
    rerender()
    const second = result.current[1]
    expect(second.increment).toBe(first.increment)
    expect(second.decrement).toBe(first.decrement)
    expect(second.set).toBe(first.set)
    expect(second.reset).toBe(first.reset)
  })
})
