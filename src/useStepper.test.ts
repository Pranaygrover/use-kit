import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useStepper } from './useStepper'

describe('useStepper', () => {
  it('starts at the first step', () => {
    const { result } = renderHook(() => useStepper(3))
    const [index, actions] = result.current
    expect(index).toBe(0)
    expect(actions.total).toBe(3)
    expect(actions.canNext).toBe(true)
    expect(actions.canBack).toBe(false)
    expect(actions.isFirst).toBe(true)
    expect(actions.isLast).toBe(false)
  })

  it('derives the total from an array of step labels', () => {
    const { result } = renderHook(() =>
      useStepper(['Details', 'Payment', 'Confirm']),
    )
    expect(result.current[1].total).toBe(3)
  })

  it('moves forward and back within the range', () => {
    const { result } = renderHook(() => useStepper(3))
    act(() => result.current[1].next())
    expect(result.current[0]).toBe(1)
    act(() => result.current[1].next())
    expect(result.current[0]).toBe(2)
    expect(result.current[1].isLast).toBe(true)
    expect(result.current[1].canNext).toBe(false)
    act(() => result.current[1].next())
    expect(result.current[0]).toBe(2)
    act(() => result.current[1].back())
    expect(result.current[0]).toBe(1)
    act(() => result.current[1].back())
    expect(result.current[0]).toBe(0)
    expect(result.current[1].canBack).toBe(false)
    act(() => result.current[1].back())
    expect(result.current[0]).toBe(0)
  })

  it('jumps to a step and clamps out-of-range indexes', () => {
    const { result } = renderHook(() => useStepper(4))
    act(() => result.current[1].goTo(2))
    expect(result.current[0]).toBe(2)
    act(() => result.current[1].goTo(99))
    expect(result.current[0]).toBe(3)
    act(() => result.current[1].goTo(-5))
    expect(result.current[0]).toBe(0)
  })

  it('starts at the given initial step and resets to it', () => {
    const { result } = renderHook(() => useStepper(5, 2))
    expect(result.current[0]).toBe(2)
    act(() => result.current[1].next())
    expect(result.current[0]).toBe(3)
    act(() => result.current[1].reset())
    expect(result.current[0]).toBe(2)
  })

  it('clamps an out-of-range initial step', () => {
    const { result } = renderHook(() => useStepper(3, 10))
    expect(result.current[0]).toBe(2)
  })

  it('keeps the action functions stable across rerenders', () => {
    const { result, rerender } = renderHook(() => useStepper(3))
    const first = result.current[1]
    rerender()
    const second = result.current[1]
    expect(second.next).toBe(first.next)
    expect(second.back).toBe(first.back)
    expect(second.goTo).toBe(first.goTo)
    expect(second.reset).toBe(first.reset)
  })
})
