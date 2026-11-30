import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { usePermission } from './usePermission'

class FakePermissionStatus extends EventTarget {
  state: PermissionState = 'prompt'
}

function installPermissionsMock(status: FakePermissionStatus) {
  const query = vi.fn(() => Promise.resolve(status as PermissionStatus))
  Object.defineProperty(window.navigator, 'permissions', {
    configurable: true,
    value: { query },
  })
  return query
}

afterEach(() => {
  delete (window.navigator as { permissions?: unknown }).permissions
  vi.restoreAllMocks()
})

describe('usePermission', () => {
  it('reports unsupported where the Permissions API is missing', () => {
    const { result } = renderHook(() => usePermission('notifications'))
    expect(result.current).toBe('unsupported')
  })

  it('reports the queried state once the promise resolves', async () => {
    const status = new FakePermissionStatus()
    status.state = 'granted'
    installPermissionsMock(status)
    const { result } = renderHook(() => usePermission('notifications'))
    await act(async () => {})
    expect(result.current).toBe('granted')
  })

  it('reports prompt and denied states', async () => {
    const status = new FakePermissionStatus()
    installPermissionsMock(status)
    const { result } = renderHook(() => usePermission('geolocation'))
    await act(async () => {})
    expect(result.current).toBe('prompt')
    status.state = 'denied'
    act(() => {
      status.dispatchEvent(new Event('change'))
    })
    expect(result.current).toBe('denied')
  })

  it('updates when the permission state changes', async () => {
    const status = new FakePermissionStatus()
    installPermissionsMock(status)
    const { result } = renderHook(() => usePermission('camera'))
    await act(async () => {})
    status.state = 'granted'
    act(() => {
      status.dispatchEvent(new Event('change'))
    })
    expect(result.current).toBe('granted')
  })

  it('re-queries when the permission name changes', async () => {
    const status = new FakePermissionStatus()
    const query = installPermissionsMock(status)
    const { rerender } = renderHook(({ name }) => usePermission(name), {
      initialProps: { name: 'notifications' as PermissionName },
    })
    await act(async () => {})
    expect(query).toHaveBeenCalledTimes(1)
    rerender({ name: 'camera' as PermissionName })
    await act(async () => {})
    expect(query).toHaveBeenCalledTimes(2)
    expect(query).toHaveBeenLastCalledWith({ name: 'camera' })
  })

  it('reports unsupported when the query rejects', async () => {
    Object.defineProperty(window.navigator, 'permissions', {
      configurable: true,
      value: { query: vi.fn(() => Promise.reject(new Error('nope'))) },
    })
    const { result } = renderHook(() => usePermission('microphone'))
    await act(async () => {})
    expect(result.current).toBe('unsupported')
  })
})
