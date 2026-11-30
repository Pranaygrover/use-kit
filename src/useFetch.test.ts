import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useFetch } from './useFetch'

function mockFetchOnce(json: unknown, ok = true, status = 200) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok,
    status,
    json: async () => json,
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('useFetch', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('starts loading and then returns the parsed data', async () => {
    mockFetchOnce({ name: 'Ada' })
    const { result } = renderHook(() =>
      useFetch<{ name: string }>('/api/users/1'),
    )
    expect(result.current.loading).toBe(true)
    expect(result.current.data).toBeUndefined()
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.data).toEqual({ name: 'Ada' })
    expect(result.current.error).toBeUndefined()
  })

  it('calls fetch with the url and options', async () => {
    const fetchMock = mockFetchOnce({ ok: true })
    const { result } = renderHook(() =>
      useFetch('/api/data', { method: 'POST' }),
    )
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [calledUrl, calledOptions] = fetchMock.mock.calls[0] as [
      string,
      RequestInit,
    ]
    expect(calledUrl).toBe('/api/data')
    expect(calledOptions.method).toBe('POST')
    expect(calledOptions.signal).toBeInstanceOf(AbortSignal)
  })

  it('sets error on a non-ok response', async () => {
    mockFetchOnce({ message: 'nope' }, false, 404)
    const { result } = renderHook(() => useFetch('/api/missing'))
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.data).toBeUndefined()
    expect(result.current.error).toBeInstanceOf(Error)
    expect((result.current.error as Error).message).toContain('404')
  })

  it('sets error when fetch rejects', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('boom')))
    const { result } = renderHook(() => useFetch('/api/down'))
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.data).toBeUndefined()
    expect((result.current.error as Error).message).toBe('boom')
  })

  it('does not fetch when the url is null', () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const { result } = renderHook(() => useFetch<string>(null))
    expect(fetchMock).not.toHaveBeenCalled()
    expect(result.current.loading).toBe(false)
    expect(result.current.data).toBeUndefined()
  })

  it('refetches when the url changes and clears the previous data', async () => {
    const first = mockFetchOnce({ v: 1 })
    const { result, rerender } = renderHook(
      ({ url }) => useFetch<{ v: number }>(url),
      { initialProps: { url: '/api/one' } },
    )
    await waitFor(() => expect(result.current.data).toEqual({ v: 1 }))
    const second = mockFetchOnce({ v: 2 })
    rerender({ url: '/api/two' })
    expect(result.current.data).toBeUndefined()
    expect(result.current.loading).toBe(true)
    await waitFor(() => expect(result.current.data).toEqual({ v: 2 }))
    expect(first).toHaveBeenCalledTimes(1)
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('refetch runs the request again', async () => {
    const fetchMock = mockFetchOnce({ v: 1 })
    const { result } = renderHook(() => useFetch<{ v: number }>('/api/x'))
    await waitFor(() => expect(result.current.data).toEqual({ v: 1 }))
    act(() => result.current.refetch())
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
  })

  it('ignores a stale response that resolves after a newer one', async () => {
    let resolveFirst: (value: unknown) => void = () => {}
    const firstPromise = new Promise(resolve => {
      resolveFirst = resolve
    })
    const fetchMock = vi
      .fn()
      .mockReturnValueOnce(
        firstPromise.then(() => ({
          ok: true,
          status: 200,
          json: async () => ({ v: 'stale' }),
        })),
      )
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ v: 'fresh' }),
      })
    vi.stubGlobal('fetch', fetchMock)
    const { result, rerender } = renderHook(
      ({ url }) => useFetch<{ v: string }>(url),
      { initialProps: { url: '/api/slow' } },
    )
    rerender({ url: '/api/fast' })
    await waitFor(() => expect(result.current.data).toEqual({ v: 'fresh' }))
    await act(async () => {
      resolveFirst(undefined)
    })
    expect(result.current.data).toEqual({ v: 'fresh' })
  })

  it('aborts the in-flight request on unmount', async () => {
    const fetchMock = vi.fn().mockImplementation(
      (_url: string, init?: RequestInit) =>
        new Promise(() => {
          // Never resolves; the abort signal is what we observe.
          void init
        }),
    )
    vi.stubGlobal('fetch', fetchMock)
    const { unmount } = renderHook(() => useFetch('/api/never'))
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const signal = (
      fetchMock.mock.calls[0] as [string, RequestInit]
    )[1].signal as AbortSignal
    unmount()
    expect(signal.aborted).toBe(true)
  })
})
