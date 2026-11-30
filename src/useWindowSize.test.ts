import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useWindowSize } from './useWindowSize'

function setViewport(width: number, height: number) {
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    value: width,
  })
  Object.defineProperty(window, 'innerHeight', {
    configurable: true,
    value: height,
  })
}

function resizeTo(width: number, height: number) {
  act(() => {
    setViewport(width, height)
    window.dispatchEvent(new Event('resize'))
  })
}

const originalWidth = Object.getOwnPropertyDescriptor(window, 'innerWidth')
const originalHeight = Object.getOwnPropertyDescriptor(window, 'innerHeight')

beforeEach(() => {
  setViewport(1024, 768)
})

afterEach(() => {
  if (originalWidth) {
    Object.defineProperty(window, 'innerWidth', originalWidth)
  }
  if (originalHeight) {
    Object.defineProperty(window, 'innerHeight', originalHeight)
  }
  vi.restoreAllMocks()
})

describe('useWindowSize', () => {
  it('returns the current viewport size initially', () => {
    setViewport(800, 600)
    const { result } = renderHook(() => useWindowSize())
    expect(result.current).toEqual({ width: 800, height: 600 })
  })

  it('updates when the window is resized', () => {
    const { result } = renderHook(() => useWindowSize())
    expect(result.current).toEqual({ width: 1024, height: 768 })
    resizeTo(640, 480)
    expect(result.current).toEqual({ width: 640, height: 480 })
    resizeTo(1920, 1080)
    expect(result.current).toEqual({ width: 1920, height: 1080 })
  })

  it('updates width and height independently', () => {
    const { result } = renderHook(() => useWindowSize())
    resizeTo(1024, 900)
    expect(result.current).toEqual({ width: 1024, height: 900 })
    resizeTo(1280, 900)
    expect(result.current).toEqual({ width: 1280, height: 900 })
  })

  it('removes the resize listener on unmount', () => {
    const removeEventListener = vi.spyOn(window, 'removeEventListener')
    const { unmount } = renderHook(() => useWindowSize())
    unmount()
    expect(removeEventListener).toHaveBeenCalledWith(
      'resize',
      expect.any(Function),
    )
  })
})
