import { fireEvent, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { usePageVisibility } from './usePageVisibility'

afterEach(() => {
  // Restore jsdom's own document.visibilityState, if mocked.
  delete (document as { visibilityState?: string }).visibilityState
})

function mockVisibilityState(state: DocumentVisibilityState) {
  Object.defineProperty(document, 'visibilityState', {
    value: state,
    configurable: true,
  })
}

describe('usePageVisibility', () => {
  it('is visible when the document is visible', () => {
    mockVisibilityState('visible')
    const { result } = renderHook(() => usePageVisibility())
    expect(result.current).toBe(true)
  })

  it('is hidden when the document starts hidden', () => {
    mockVisibilityState('hidden')
    const { result } = renderHook(() => usePageVisibility())
    expect(result.current).toBe(false)
  })

  it('updates when the visibility changes', () => {
    mockVisibilityState('visible')
    const { result } = renderHook(() => usePageVisibility())
    expect(result.current).toBe(true)
    mockVisibilityState('hidden')
    fireEvent(document, new Event('visibilitychange'))
    expect(result.current).toBe(false)
    mockVisibilityState('visible')
    fireEvent(document, new Event('visibilitychange'))
    expect(result.current).toBe(true)
  })

  it('treats prerender as not visible', () => {
    // 'prerender' is a real visibilityState value in browsers, but this
    // TS DOM lib's DocumentVisibilityState union omits it — cast to test it.
    mockVisibilityState('prerender' as DocumentVisibilityState)
    const { result } = renderHook(() => usePageVisibility())
    expect(result.current).toBe(false)
  })

  it('removes its listener on unmount', () => {
    mockVisibilityState('visible')
    const removeSpy = vi.spyOn(document, 'removeEventListener')
    const { unmount } = renderHook(() => usePageVisibility())
    unmount()
    expect(removeSpy).toHaveBeenCalledWith(
      'visibilitychange',
      expect.any(Function),
    )
    removeSpy.mockRestore()
  })
})
