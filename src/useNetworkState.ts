import { useEffect, useState } from 'react'

/** Subset of the `navigator.connection` (Network Information API) shape. */
interface NetworkConnectionLike {
  effectiveType?: string
  downlink?: number
  rtt?: number
  saveData?: boolean
  addEventListener: (type: string, listener: () => void) => void
  removeEventListener: (type: string, listener: () => void) => void
}

export interface NetworkState {
  /** Whether the browser reports an internet connection. */
  online: boolean
  /** Effective connection type, e.g. `'4g'` — only where supported. */
  effectiveType?: string
  /** Estimated downlink speed in megabits per second — only where supported. */
  downlink?: number
  /** Estimated round-trip time in milliseconds — only where supported. */
  rtt?: number
  /** Whether the user requested reduced data usage — only where supported. */
  saveData?: boolean
}

function getConnection(): NetworkConnectionLike | undefined {
  if (typeof navigator === 'undefined') return undefined
  const nav = navigator as Navigator & { connection?: unknown }
  const connection = nav.connection
  if (
    connection &&
    typeof connection === 'object' &&
    'addEventListener' in connection &&
    'removeEventListener' in connection
  ) {
    return connection as NetworkConnectionLike
  }
  return undefined
}

function readState(): NetworkState {
  const online = typeof navigator === 'undefined' ? true : navigator.onLine
  const connection = getConnection()
  return {
    online,
    effectiveType: connection?.effectiveType,
    downlink: connection?.downlink,
    rtt: connection?.rtt,
    saveData: connection?.saveData,
  }
}

/**
 * Live network status: online/offline plus the Network Information API
 * details (`effectiveType`, `downlink`, `rtt`, `saveData`) wherever the
 * browser exposes them. Assumes online during server-side rendering.
 */
export function useNetworkState(): NetworkState {
  const [state, setState] = useState<NetworkState>(readState)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const update = () => setState(readState())
    const connection = getConnection()
    setState(readState())
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    connection?.addEventListener('change', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
      connection?.removeEventListener('change', update)
    }
  }, [])

  return state
}
