import { useEffect, useState } from 'react'

export interface GeolocationState {
  /** `true` while the first position is still being resolved. */
  loading: boolean
  /** Latitude in decimal degrees, or `null` until resolved. */
  latitude: number | null
  /** Longitude in decimal degrees, or `null` until resolved. */
  longitude: number | null
  /** Accuracy of the coordinates in meters, or `null` until resolved. */
  accuracy: number | null
  /** Timestamp of the last position, or `null` until resolved. */
  timestamp: number | null
  /** The failure, or `null` when the position resolved. */
  error: GeolocationPositionError | Error | null
}

const initialState: GeolocationState = {
  loading: true,
  latitude: null,
  longitude: null,
  accuracy: null,
  timestamp: null,
  error: null,
}

/**
 * Tracks the device's live position with `navigator.geolocation`.
 * Watches the position and updates as it changes; the watch is cleared
 * on unmount or when the options change. Reports an error when
 * geolocation is unavailable or the user denies permission.
 */
export function useGeolocation(options?: PositionOptions): GeolocationState {
  const [state, setState] = useState<GeolocationState>(initialState)
  // Destructure the options so an inline options object does not
  // re-subscribe the watch on every render.
  const enableHighAccuracy = options?.enableHighAccuracy
  const timeout = options?.timeout
  const maximumAge = options?.maximumAge

  useEffect(() => {
    if (
      typeof navigator === 'undefined' ||
      typeof navigator.geolocation === 'undefined'
    ) {
      setState({
        ...initialState,
        loading: false,
        error: new Error('Geolocation is not supported by this browser'),
      })
      return
    }

    const onSuccess = (position: GeolocationPosition) => {
      setState({
        loading: false,
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        timestamp: position.timestamp,
        error: null,
      })
    }
    const onError = (error: GeolocationPositionError) => {
      setState(prev => ({ ...prev, loading: false, error }))
    }

    const watchId = navigator.geolocation.watchPosition(onSuccess, onError, {
      enableHighAccuracy,
      timeout,
      maximumAge,
    })
    return () => navigator.geolocation?.clearWatch(watchId)
  }, [enableHighAccuracy, timeout, maximumAge])

  return state
}
