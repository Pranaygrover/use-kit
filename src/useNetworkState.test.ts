import { act, fireEvent, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useNetworkState } from './useNetworkState'

afterEach(() => {
  // Restore jsdom's own navigator.onLine / navigator.connection, if mocked.
  delete (window.navigator as { onLine?: boolean }).onLine
  delete (window.navigator as { connection?: unknown }).connection
})

function mockOnLine(value: boolean) {
  Object.defineProperty(window.navigator, 'onLine', {
    value,
    configurable: true,
  })
}

function mockConnection(initial: {
  effectiveType?: string
  downlink?: number
  rtt?: number
  saveData?: boolean
}) {
  const listeners = new Map<string, Array<() => void>>()
  const connection = {
    ...initial,
    addEventListener: vi.fn((type: string, listener: () => void) => {
      const list = listeners.get(type) ?? []
      list.push(listener)
      listeners.set(type, list)
    }),
    removeEventListener: vi.fn((type: string, listener: () => void) => {
      const list = listeners.get(type) ?? []
      listeners.set(
        type,
        list.filter(l => l !== listener),
      )
    }),
  }
  Object.defineProperty(window.navigator, 'connection', {
    value: connection,
    configurable: true,
  })
  return {
    connection,
    fireChange() {
      for (const listener of listeners.get('change') ?? []) listener()
    },
  }
}

describe('useNetworkState', () => {
  it('starts online with no connection details in jsdom', () => {
    const { result } = renderHook(() => useNetworkState())
    expect(result.current.online).toBe(true)
    expect(result.current.effectiveType).toBeUndefined()
    expect(result.current.downlink).toBeUndefined()
    expect(result.current.rtt).toBeUndefined()
    expect(result.current.saveData).toBeUndefined()
  })

  it('reflects a mocked navigator.onLine at mount', () => {
    mockOnLine(false)
    const { result } = renderHook(() => useNetworkState())
    expect(result.current.online).toBe(false)
  })

  it('goes offline and back online on window events', () => {
    const { result } = renderHook(() => useNetworkState())
    // Dispatching the event alone does not flip navigator.onLine in jsdom,
    // so mock the value the way a real browser would report it.
    mockOnLine(false)
    fireEvent(window, new Event('offline'))
    expect(result.current.online).toBe(false)
    mockOnLine(true)
    fireEvent(window, new Event('online'))
    expect(result.current.online).toBe(true)
  })

  it('reads connection details from navigator.connection', () => {
    mockConnection({ effectiveType: '4g', downlink: 10, rtt: 50, saveData: true })
    const { result } = renderHook(() => useNetworkState())
    expect(result.current.online).toBe(true)
    expect(result.current.effectiveType).toBe('4g')
    expect(result.current.downlink).toBe(10)
    expect(result.current.rtt).toBe(50)
    expect(result.current.saveData).toBe(true)
  })

  it('updates when the connection fires a change event', () => {
    const { connection, fireChange } = mockConnection({ effectiveType: '4g' })
    const { result } = renderHook(() => useNetworkState())
    expect(result.current.effectiveType).toBe('4g')
    connection.effectiveType = '3g'
    act(() => fireChange())
    expect(result.current.effectiveType).toBe('3g')
  })

  it('removes its listeners on unmount', () => {
    const { connection } = mockConnection({ effectiveType: '4g' })
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const { unmount } = renderHook(() => useNetworkState())
    unmount()
    expect(removeSpy).toHaveBeenCalledWith('online', expect.any(Function))
    expect(removeSpy).toHaveBeenCalledWith('offline', expect.any(Function))
    removeSpy.mockRestore()
    // The connection's change listener was removed too.
    expect(connection.removeEventListener).toHaveBeenCalledWith(
      'change',
      expect.any(Function),
    )
  })
})
