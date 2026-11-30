import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useOrientation } from './useOrientation'

afterEach(() => {
  // Restore anything the tests mocked on the window.
  delete (window.screen as unknown as Record<string, unknown>).orientation
  delete (window as unknown as Record<string, unknown>).innerWidth
  delete (window as unknown as Record<string, unknown>).innerHeight
  vi.restoreAllMocks()
})

function setViewport(width: number, height: number) {
  Object.defineProperty(window, 'innerWidth', {
    value: width,
    configurable: true,
  })
  Object.defineProperty(window, 'innerHeight', {
    value: height,
    configurable: true,
  })
}

interface OrientationMock {
  angle: number
  type: string
  addEventListener: ReturnType<typeof vi.fn>
  removeEventListener: ReturnType<typeof vi.fn>
  dispatch: (event: Event) => void
}

function mockScreenOrientation(angle: number, type: string): OrientationMock {
  const target = new EventTarget()
  const mock: OrientationMock = {
    angle,
    type,
    addEventListener: vi.fn(target.addEventListener.bind(target)),
    removeEventListener: vi.fn(target.removeEventListener.bind(target)),
    dispatch: (event: Event) => target.dispatchEvent(event),
  }
  Object.defineProperty(window.screen, 'orientation', {
    value: mock,
    configurable: true,
  })
  return mock
}

describe('useOrientation', () => {
  it('falls back to the viewport aspect ratio when screen.orientation is absent', () => {
    // jsdom defaults to a 1024×768 (landscape) viewport.
    const { result } = renderHook(() => useOrientation())
    expect(result.current).toEqual({ angle: 90, type: 'landscape-primary' })
  })

  it('falls back to portrait for a tall viewport', () => {
    setViewport(400, 800)
    const { result } = renderHook(() => useOrientation())
    expect(result.current).toEqual({ angle: 0, type: 'portrait-primary' })
  })

  it('reads angle and type from screen.orientation when available', () => {
    mockScreenOrientation(90, 'landscape-primary')
    const { result } = renderHook(() => useOrientation())
    expect(result.current).toEqual({ angle: 90, type: 'landscape-primary' })
  })

  it('updates when the orientation changes', () => {
    const mock = mockScreenOrientation(0, 'portrait-primary')
    const { result } = renderHook(() => useOrientation())
    expect(result.current).toEqual({ angle: 0, type: 'portrait-primary' })
    act(() => {
      mock.angle = 90
      mock.type = 'landscape-primary'
      mock.dispatch(new Event('change'))
    })
    expect(result.current).toEqual({ angle: 90, type: 'landscape-primary' })
  })

  it('updates on window resize in the fallback path', () => {
    setViewport(400, 800)
    const { result } = renderHook(() => useOrientation())
    expect(result.current).toEqual({ angle: 0, type: 'portrait-primary' })
    act(() => {
      setViewport(1024, 768)
      window.dispatchEvent(new Event('resize'))
    })
    expect(result.current).toEqual({ angle: 90, type: 'landscape-primary' })
  })

  it('removes the orientation listener on unmount', () => {
    const mock = mockScreenOrientation(0, 'portrait-primary')
    const { unmount } = renderHook(() => useOrientation())
    unmount()
    expect(mock.removeEventListener).toHaveBeenCalledWith(
      'change',
      expect.any(Function),
    )
  })
})
