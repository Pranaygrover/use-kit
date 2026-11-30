import { useEffect, useState } from 'react'

export type PermissionQueryState =
  | PermissionState
  | 'unsupported'

/**
 * Live permission state for a browser permission such as
 * `'notifications'`, `'geolocation'` or `'camera'`, from
 * `navigator.permissions.query()`. Returns `'unsupported'` where the
 * Permissions API is unavailable (including server rendering) and
 * updates when the user changes the permission.
 */
export function usePermission(name: PermissionName): PermissionQueryState {
  const [state, setState] = useState<PermissionQueryState>('unsupported')

  useEffect(() => {
    const permissions = navigator.permissions
    if (!permissions || typeof permissions.query !== 'function') {
      setState('unsupported')
      return
    }

    let status: PermissionStatus | undefined
    let cancelled = false

    const update = () => {
      if (status) setState(status.state)
    }

    permissions
      .query({ name })
      .then(s => {
        if (cancelled) return
        status = s
        setState(s.state)
        s.addEventListener('change', update)
      })
      .catch(() => {
        if (!cancelled) setState('unsupported')
      })

    return () => {
      cancelled = true
      status?.removeEventListener('change', update)
    }
  }, [name])

  return state
}
