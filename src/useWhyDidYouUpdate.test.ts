import { renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useWhyDidYouUpdate } from './useWhyDidYouUpdate'

describe('useWhyDidYouUpdate', () => {
  const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {})

  afterEach(() => {
    logSpy.mockClear()
  })

  it('logs nothing on mount', () => {
    renderHook(
      ({ a, b }: { a: number; b: number }) =>
        useWhyDidYouUpdate('Test', { a, b }),
      { initialProps: { a: 1, b: 2 } },
    )
    expect(logSpy).not.toHaveBeenCalled()
  })

  it('logs nothing when nothing changed', () => {
    const { rerender } = renderHook(
      ({ a, b }: { a: number; b: number }) =>
        useWhyDidYouUpdate('Test', { a, b }),
      { initialProps: { a: 1, b: 2 } },
    )
    rerender({ a: 1, b: 2 })
    expect(logSpy).not.toHaveBeenCalled()
  })

  it('logs the changed props with from and to values', () => {
    const { rerender } = renderHook(
      ({ a, b }: { a: number; b: number }) =>
        useWhyDidYouUpdate('Test', { a, b }),
      { initialProps: { a: 1, b: 2 } },
    )
    rerender({ a: 3, b: 2 })
    expect(logSpy).toHaveBeenCalledTimes(1)
    expect(logSpy).toHaveBeenCalledWith('[why-did-you-update] Test', {
      a: { from: 1, to: 3 },
    })
  })

  it('logs added and removed props', () => {
    const { rerender } = renderHook(
      (props: Record<string, unknown>) => useWhyDidYouUpdate('Test', props),
      { initialProps: { a: 1 } as Record<string, unknown> },
    )
    rerender({ b: 2 })
    expect(logSpy).toHaveBeenCalledTimes(1)
    expect(logSpy).toHaveBeenCalledWith('[why-did-you-update] Test', {
      a: { from: 1, to: undefined },
      b: { from: undefined, to: 2 },
    })
  })

  it('treats a new object identity as a change', () => {
    const { rerender } = renderHook(
      (props: Record<string, unknown>) => useWhyDidYouUpdate('Test', props),
      { initialProps: { obj: { x: 1 } } },
    )
    rerender({ obj: { x: 1 } })
    expect(logSpy).toHaveBeenCalledTimes(1)
    expect(logSpy).toHaveBeenCalledWith('[why-did-you-update] Test', {
      obj: { from: { x: 1 }, to: { x: 1 } },
    })
  })
})
