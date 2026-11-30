import { useCallback, useEffect, useRef, useState } from 'react'

export interface UseFetchResult<T> {
  /** The parsed JSON body, once the request succeeds. */
  data: T | undefined
  /** The rejection reason, once the request fails. */
  error: unknown
  /** True while a request is in flight. */
  loading: boolean
  /** Run the request again. */
  refetch: () => void
}

/**
 * Fetches `url` as JSON and tracks loading, data and error. The request
 * runs on mount and whenever `url` changes; passing `null` fetches
 * nothing. An in-flight request is aborted when `url` changes or the
 * component unmounts, and a stale response can never overwrite a newer
 * one. `options` is read through a ref, so an inline options object does
 * not re-trigger the fetch.
 */
export function useFetch<T>(
  url: string | null,
  options?: RequestInit,
): UseFetchResult<T> {
  const [data, setData] = useState<T | undefined>(undefined)
  const [error, setError] = useState<unknown>(undefined)
  const [loading, setLoading] = useState(url !== null)
  const [nonce, setNonce] = useState(0)
  const optionsRef = useRef(options)
  const requestIdRef = useRef(0)

  useEffect(() => {
    optionsRef.current = options
  })

  const refetch = useCallback(() => setNonce(n => n + 1), [])

  useEffect(() => {
    if (url === null) {
      setData(undefined)
      setError(undefined)
      setLoading(false)
      return
    }

    const controller = new AbortController()
    const requestId = ++requestIdRef.current
    setData(undefined)
    setError(undefined)
    setLoading(true)

    const run = async () => {
      try {
        const response = await fetch(url, {
          ...optionsRef.current,
          signal: controller.signal,
        })
        if (!response.ok) {
          throw new Error(
            `Request failed with status ${response.status}`,
          )
        }
        const json = (await response.json()) as T
        if (requestId !== requestIdRef.current) return
        setData(json)
        setLoading(false)
      } catch (err) {
        if (controller.signal.aborted) return
        if (requestId !== requestIdRef.current) return
        setError(err)
        setLoading(false)
      }
    }

    void run()
    return () => controller.abort()
  }, [url, nonce])

  return { data, error, loading, refetch }
}
