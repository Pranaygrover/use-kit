import { renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useUpdateEffect } from './useUpdateEffect'

describe('useUpdateEffect', () => {
  it('does not run the effect on mount', () => {
    const effect = vi.fn()
    renderHook(() => useUpdateEffect(effect, []))
    expect(effect).not.toHaveBeenCalled()
  })

  it('runs the effect when a dependency changes', () => {
    const effect = vi.fn()
    const { rerender } = renderHook(
      ({ value }) => useUpdateEffect(effect, [value]),
      { initialProps: { value: 1 } },
    )
    expect(effect).not.toHaveBeenCalled()
    rerender({ value: 2 })
    expect(effect).toHaveBeenCalledTimes(1)
    rerender({ value: 3 })
    expect(effect).toHaveBeenCalledTimes(2)
  })

  it('does not run the effect when dependencies stay the same', () => {
    const effect = vi.fn()
    const { rerender } = renderHook(
      ({ value }) => useUpdateEffect(effect, [value]),
      { initialProps: { value: 1 } },
    )
    rerender({ value: 1 })
    rerender({ value: 1 })
    expect(effect).not.toHaveBeenCalled()
  })

  it('runs the effect on every update when no deps are given', () => {
    const effect = vi.fn()
    const { rerender } = renderHook(() => useUpdateEffect(effect))
    expect(effect).not.toHaveBeenCalled()
    rerender()
    expect(effect).toHaveBeenCalledTimes(1)
    rerender()
    expect(effect).toHaveBeenCalledTimes(2)
  })

  it('runs the cleanup when dependencies change', () => {
    const cleanup = vi.fn()
    const effect = vi.fn(() => cleanup)
    const { rerender } = renderHook(
      ({ value }) => useUpdateEffect(effect, [value]),
      { initialProps: { value: 1 } },
    )
    rerender({ value: 2 })
    expect(cleanup).not.toHaveBeenCalled()
    rerender({ value: 3 })
    expect(cleanup).toHaveBeenCalledTimes(1)
  })

  it('runs the cleanup on unmount after the effect ran', () => {
    const cleanup = vi.fn()
    const effect = vi.fn(() => cleanup)
    const { rerender, unmount } = renderHook(
      ({ value }) => useUpdateEffect(effect, [value]),
      { initialProps: { value: 1 } },
    )
    rerender({ value: 2 })
    unmount()
    expect(cleanup).toHaveBeenCalledTimes(1)
  })
})
