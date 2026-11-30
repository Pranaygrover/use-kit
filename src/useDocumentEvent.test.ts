import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useDocumentEvent } from './useDocumentEvent'

describe('useDocumentEvent', () => {
  it('calls the handler when the event fires on document', () => {
    const handler = vi.fn()
    renderHook(() => useDocumentEvent('click', handler))
    act(() => {
      document.dispatchEvent(new MouseEvent('click'))
    })
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('does not call the handler for a different event', () => {
    const handler = vi.fn()
    renderHook(() => useDocumentEvent('click', handler))
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown'))
    })
    expect(handler).not.toHaveBeenCalled()
  })

  it('always calls the latest handler without re-subscribing', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { rerender } = renderHook(
      ({ handler }: { handler: () => void }) =>
        useDocumentEvent('click', handler),
      { initialProps: { handler: first } },
    )
    rerender({ handler: second })
    act(() => {
      document.dispatchEvent(new MouseEvent('click'))
    })
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('re-subscribes when the event name changes', () => {
    const handler = vi.fn()
    const { rerender } = renderHook(
      ({ eventName }: { eventName: 'click' | 'keydown' }) =>
        useDocumentEvent(eventName, handler),
      { initialProps: { eventName: 'click' as 'click' | 'keydown' } },
    )
    rerender({ eventName: 'keydown' as const })
    act(() => {
      document.dispatchEvent(new MouseEvent('click'))
    })
    expect(handler).not.toHaveBeenCalled()
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown'))
    })
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('removes the listener on unmount', () => {
    const handler = vi.fn()
    const { unmount } = renderHook(() => useDocumentEvent('click', handler))
    unmount()
    act(() => {
      document.dispatchEvent(new MouseEvent('click'))
    })
    expect(handler).not.toHaveBeenCalled()
  })
})
