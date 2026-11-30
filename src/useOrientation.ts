import { useEffect, useState } from 'react'

export type OrientationType =
  | 'portrait-primary'
  | 'portrait-secondary'
  | 'landscape-primary'
  | 'landscape-secondary'

export interface OrientationState {
  /** The current orientation angle in degrees. */
  angle: number
  /** The current orientation type. */
  type: OrientationType
}

function readOrientation(): OrientationState {
  if (typeof window === 'undefined') {
    return { angle: 0, type: 'portrait-primary' }
  }
  const orientation = window.screen?.orientation
  if (orientation) {
    return {
      angle: orientation.angle ?? 0,
      type: orientation.type ?? 'portrait-primary',
    }
  }
  // Fallback for environments without `screen.orientation`: derive
  // the orientation from the viewport aspect ratio.
  const portrait = window.innerHeight >= window.innerWidth
  return {
    angle: portrait ? 0 : 90,
    type: portrait ? 'portrait-primary' : 'landscape-primary',
  }
}

/**
 * Live device orientation from `screen.orientation`, falling back to
 * the viewport aspect ratio where the API is unavailable. Updates on
 * orientation changes (or window resize in the fallback path) and is
 * safe to render on the server.
 */
export function useOrientation(): OrientationState {
  const [state, setState] = useState<OrientationState>(readOrientation)

  useEffect(() => {
    const orientation = window.screen?.orientation
    const onChange = () => setState(readOrientation())
    if (orientation && typeof orientation.addEventListener === 'function') {
      orientation.addEventListener('change', onChange)
      return () => orientation.removeEventListener('change', onChange)
    }
    window.addEventListener('resize', onChange)
    return () => window.removeEventListener('resize', onChange)
  }, [])

  return state
}
