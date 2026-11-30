import { useCallback, useEffect, useRef, useState } from 'react'

export type AsyncStatus = 'idle' | 'pending' | 'success' | 'error'

export interface UseAsyncResult<T> {
  /** Current state of the async work. */
  status: AsyncStatus
  /** The resolved value, once the call succeeds. */
  data: T | undefined
  /** The rejection reason, once the call fails. */
  error: unknown
  /** Run the async function again. */
  execute: () => Promise<T | undefined>
}

/**
 * Runs an async function and tracks its status, data and error. It runs
 * once on mount (unless `immediate` is false), and `execute` runs it
 * again on demand. The latest `asyncFn` is always used, so callers can
 * pass an inline function without re-running the work on every render.
 * State updates after unmount are ignored.
 */
export function useAsync<T>(
  asyncFn: () => Promise<T>,
  immediate = true,
): UseAsyncResult<T> {
  const [status, setStatus] = useState<AsyncStatus>('idle')
  const [data, setData] = useState<T | undefined>(undefined)
  const [error, setError] = useState<unknown>(undefined)
  const mountedRef = useRef(true)
  const fnRef = useRef(asyncFn)

  useEffect(() => {
    fnRef.current = asyncFn
  })

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const execute = useCallback(async () => {
    setStatus('pending')
    setError(undefined)
    try {
      const result = await fnRef.current()
      if (!mountedRef.current) return undefined
      setData(result)
      setStatus('success')
      return result
    } catch (err) {
      if (!mountedRef.current) return undefined
      setError(err)
      setStatus('error')
      return undefined
    }
  }, [])

  useEffect(() => {
    if (immediate) void execute()
  }, [execute, immediate])

  return { status, data, error, execute }
}
