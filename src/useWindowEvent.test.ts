import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useWindowEvent } from './useWindowEvent'

describe('useWindowEvent', () => {
  it('calls the handler when the event fires on window', () => {
    const handler = vi.fn()
    renderHook(() => useWindowEvent('resize', handler))
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('does not call the handler for a different event', () => {
    const handler = vi.fn()
    renderHook(() => useWindowEvent('resize', handler))
    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })
    expect(handler).not.toHaveBeenCalled()
  })

  it('always calls the latest handler without re-subscribing', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { rerender } = renderHook(
      ({ handler }: { handler: () => void }) =>
        useWindowEvent('resize', handler),
      { initialProps: { handler: first } },
    )
    rerender({ handler: second })
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('re-subscribes when the event name changes', () => {
    const handler = vi.fn()
    const { rerender } = renderHook(
      ({ eventName }: { eventName: 'resize' | 'scroll' }) =>
        useWindowEvent(eventName, handler),
      { initialProps: { eventName: 'resize' as 'resize' | 'scroll' } },
    )
    rerender({ eventName: 'scroll' as const })
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    expect(handler).not.toHaveBeenCalled()
    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('removes the listener on unmount', () => {
    const handler = vi.fn()
    const { unmount } = renderHook(() => useWindowEvent('resize', handler))
    unmount()
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    expect(handler).not.toHaveBeenCalled()
  })
})
