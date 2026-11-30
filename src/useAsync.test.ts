import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useAsync } from './useAsync'

afterEach(cleanup)

function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason?: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

describe('useAsync', () => {
  it('resolves to success with the data', async () => {
    const d = deferred<number>()
    const { result } = renderHook(() => useAsync(() => d.promise))
    expect(result.current.status).toBe('pending')
    expect(result.current.data).toBe(undefined)
    act(() => {
      d.resolve(42)
    })
    await waitFor(() => expect(result.current.status).toBe('success'))
    expect(result.current.data).toBe(42)
    expect(result.current.error).toBe(undefined)
  })

  it('rejects to error status with the reason', async () => {
    const d = deferred<number>()
    const { result } = renderHook(() => useAsync(() => d.promise))
    const reason = new Error('boom')
    act(() => {
      d.reject(reason)
    })
    await waitFor(() => expect(result.current.status).toBe('error'))
    expect(result.current.error).toBe(reason)
    expect(result.current.data).toBe(undefined)
  })

  it('stays idle when immediate is false until execute runs', async () => {
    const { result } = renderHook(() =>
      useAsync(() => Promise.resolve('ready'), false),
    )
    expect(result.current.status).toBe('idle')
    let value: string | undefined
    await act(async () => {
      value = await result.current.execute()
    })
    expect(value).toBe('ready')
    expect(result.current.status).toBe('success')
    expect(result.current.data).toBe('ready')
  })

  it('execute uses the latest async function', async () => {
    const { result, rerender } = renderHook(
      ({ fn }) => useAsync(fn, false),
      { initialProps: { fn: () => Promise.resolve('one') } },
    )
    rerender({ fn: () => Promise.resolve('two') })
    let value: string | undefined
    await act(async () => {
      value = await result.current.execute()
    })
    expect(value).toBe('two')
    expect(result.current.data).toBe('two')
    expect(result.current.status).toBe('success')
  })

  it('execute returns the resolved value and re-runs the work', async () => {
    let count = 0
    const { result } = renderHook(() =>
      useAsync(() => Promise.resolve(++count), false),
    )
    let first: number | undefined
    await act(async () => {
      first = await result.current.execute()
    })
    expect(first).toBe(1)
    let second: number | undefined
    await act(async () => {
      second = await result.current.execute()
    })
    expect(second).toBe(2)
    expect(result.current.data).toBe(2)
  })

  it('ignores the result after unmount without errors', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const d = deferred<number>()
    const { unmount } = renderHook(() => useAsync(() => d.promise))
    unmount()
    act(() => {
      d.resolve(7)
    })
    await act(async () => {
      await d.promise
    })
    expect(errorSpy).not.toHaveBeenCalled()
    errorSpy.mockRestore()
  })
})
