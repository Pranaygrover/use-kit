import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useEventListener } from './useEventListener'

function dispatchClick(target: Window | Document | HTMLElement) {
  act(() => {
    target.dispatchEvent(new MouseEvent('click'))
  })
}

describe('useEventListener', () => {
  it('listens on window by default', () => {
    const handler = vi.fn()
    renderHook(() => useEventListener('click', handler))
    expect(handler).not.toHaveBeenCalled()
    dispatchClick(window)
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('always calls the latest handler', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { rerender } = renderHook(
      ({ handler }) => useEventListener('click', handler),
      { initialProps: { handler: first } },
    )
    rerender({ handler: second })
    dispatchClick(window)
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('removes the listener on unmount', () => {
    const handler = vi.fn()
    const { unmount } = renderHook(() =>
      useEventListener('click', handler),
    )
    unmount()
    dispatchClick(window)
    expect(handler).not.toHaveBeenCalled()
  })

  it('listens on a ref element when given one', () => {
    const handler = vi.fn()
    const element = document.createElement('div')
    const ref = { current: element }
    renderHook(() => useEventListener('click', handler, ref))
    dispatchClick(element)
    expect(handler).toHaveBeenCalledTimes(1)
    dispatchClick(window)
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('listens on document when given it', () => {
    const handler = vi.fn()
    renderHook(() => useEventListener('click', handler, document))
    dispatchClick(document)
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('does nothing for a null target', () => {
    const handler = vi.fn()
    renderHook(() => useEventListener('click', handler, null))
    dispatchClick(window)
    expect(handler).not.toHaveBeenCalled()
  })

  it('does nothing for a ref with no element yet', () => {
    const handler = vi.fn()
    const ref = { current: null }
    renderHook(() => useEventListener('click', handler, ref))
    dispatchClick(window)
    expect(handler).not.toHaveBeenCalled()
  })

  it('passes options through to the listener', () => {
    const handler = vi.fn()
    renderHook(() => useEventListener('click', handler, window, { once: true }))
    dispatchClick(window)
    dispatchClick(window)
    expect(handler).toHaveBeenCalledTimes(1)
  })
})
