import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useGeolocation } from './useGeolocation'

type SuccessCallback = (position: GeolocationPosition) => void
type ErrorCallback = (error: GeolocationPositionError) => void

interface GeolocationMock {
  watchPosition: ReturnType<typeof vi.fn>
  clearWatch: ReturnType<typeof vi.fn>
  triggerSuccess: (position: GeolocationPosition) => void
  triggerError: (error: GeolocationPositionError) => void
}

const POSITION: GeolocationPosition = {
  coords: {
    latitude: 51.5074,
    longitude: -0.1278,
    accuracy: 10,
    altitude: null,
    altitudeAccuracy: null,
    heading: null,
    speed: null,
    toJSON: () => ({}),
  },
  timestamp: 1700000000000,
  toJSON: () => ({}),
}

const POSITION_ERROR: GeolocationPositionError = {
  code: 1,
  message: 'User denied Geolocation',
  PERMISSION_DENIED: 1,
  POSITION_UNAVAILABLE: 2,
  TIMEOUT: 3,
}

function installGeolocationMock(): GeolocationMock {
  let onSuccess: SuccessCallback | null = null
  let onError: ErrorCallback | null = null
  const watchPosition = vi.fn(
    (success: SuccessCallback, error: ErrorCallback) => {
      onSuccess = success
      onError = error
      return 42
    },
  )
  const clearWatch = vi.fn()
  const mock = { watchPosition, clearWatch }
  Object.defineProperty(window.navigator, 'geolocation', {
    configurable: true,
    get: () => mock,
  })
  return {
    watchPosition,
    clearWatch,
    triggerSuccess(position: GeolocationPosition) {
      act(() => {
        onSuccess?.(position)
      })
    },
    triggerError(error: GeolocationPositionError) {
      act(() => {
        onError?.(error)
      })
    },
  }
}

function installMissingGeolocation() {
  Object.defineProperty(window.navigator, 'geolocation', {
    configurable: true,
    get: () => undefined,
  })
}

afterEach(() => {
  delete (window.navigator as unknown as Record<string, unknown>)
    .geolocation
  vi.restoreAllMocks()
})

describe('useGeolocation', () => {
  it('starts loading with no coordinates', () => {
    installGeolocationMock()
    const { result } = renderHook(() => useGeolocation())
    expect(result.current).toEqual({
      loading: true,
      latitude: null,
      longitude: null,
      accuracy: null,
      timestamp: null,
      error: null,
    })
  })

  it('reports coordinates after the watch succeeds', () => {
    const mock = installGeolocationMock()
    const { result } = renderHook(() => useGeolocation())
    mock.triggerSuccess(POSITION)
    expect(result.current).toEqual({
      loading: false,
      latitude: 51.5074,
      longitude: -0.1278,
      accuracy: 10,
      timestamp: 1700000000000,
      error: null,
    })
  })

  it('reports the error when the watch fails', () => {
    const mock = installGeolocationMock()
    const { result } = renderHook(() => useGeolocation())
    mock.triggerError(POSITION_ERROR)
    expect(result.current.loading).toBe(false)
    expect(result.current.latitude).toBeNull()
    expect(result.current.error).toBe(POSITION_ERROR)
  })

  it('reports an unsupported error when geolocation is missing', () => {
    installMissingGeolocation()
    const { result } = renderHook(() => useGeolocation())
    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBeInstanceOf(Error)
    expect(result.current.error?.message).toBe(
      'Geolocation is not supported by this browser',
    )
  })

  it('passes options through to watchPosition', () => {
    const mock = installGeolocationMock()
    renderHook(() =>
      useGeolocation({
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      }),
    )
    expect(mock.watchPosition).toHaveBeenCalledWith(
      expect.any(Function),
      expect.any(Function),
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 },
    )
  })

  it('does not re-subscribe when rerendered with a new inline options object', () => {
    const mock = installGeolocationMock()
    const { rerender } = renderHook(
      ({ options }) => useGeolocation(options),
      { initialProps: { options: { enableHighAccuracy: true } } },
    )
    rerender({ options: { enableHighAccuracy: true } })
    expect(mock.watchPosition).toHaveBeenCalledTimes(1)
    expect(mock.clearWatch).not.toHaveBeenCalled()
  })

  it('re-subscribes when an option value changes', () => {
    const mock = installGeolocationMock()
    const { rerender } = renderHook(
      ({ options }) => useGeolocation(options),
      { initialProps: { options: { timeout: 1000 } } },
    )
    rerender({ options: { timeout: 5000 } })
    expect(mock.watchPosition).toHaveBeenCalledTimes(2)
    expect(mock.clearWatch).toHaveBeenCalledWith(42)
  })

  it('clears the watch on unmount', () => {
    const mock = installGeolocationMock()
    const { unmount } = renderHook(() => useGeolocation())
    unmount()
    expect(mock.clearWatch).toHaveBeenCalledWith(42)
  })
})
