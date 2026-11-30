import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useBattery } from './useBattery'

class FakeBattery extends EventTarget {
  charging = true
  level = 0.8
  chargingTime = 1200
  dischargingTime = Infinity
}

function installBatteryMock(battery: FakeBattery) {
  const getBattery = vi.fn(() => Promise.resolve(battery))
  Object.defineProperty(window.navigator, 'getBattery', {
    configurable: true,
    value: getBattery,
  })
  return getBattery
}

afterEach(() => {
  delete (window.navigator as { getBattery?: unknown }).getBattery
  vi.restoreAllMocks()
})

describe('useBattery', () => {
  it('reports unsupported where the Battery API is missing', () => {
    const { result } = renderHook(() => useBattery())
    expect(result.current).toEqual({
      supported: false,
      charging: false,
      level: 1,
      chargingTime: Infinity,
      dischargingTime: Infinity,
    })
  })

  it('reports the battery state once getBattery resolves', async () => {
    installBatteryMock(new FakeBattery())
    const { result } = renderHook(() => useBattery())
    await act(async () => {})
    expect(result.current).toEqual({
      supported: true,
      charging: true,
      level: 0.8,
      chargingTime: 1200,
      dischargingTime: Infinity,
    })
  })

  it('updates when the level changes', async () => {
    const battery = new FakeBattery()
    installBatteryMock(battery)
    const { result } = renderHook(() => useBattery())
    await act(async () => {})
    battery.level = 0.42
    act(() => {
      battery.dispatchEvent(new Event('levelchange'))
    })
    expect(result.current.level).toBe(0.42)
  })

  it('updates when charging state changes', async () => {
    const battery = new FakeBattery()
    installBatteryMock(battery)
    const { result } = renderHook(() => useBattery())
    await act(async () => {})
    battery.charging = false
    battery.dischargingTime = 3600
    act(() => {
      battery.dispatchEvent(new Event('chargingchange'))
    })
    expect(result.current.charging).toBe(false)
    expect(result.current.dischargingTime).toBe(3600)
  })

  it('removes its listeners on unmount', async () => {
    const battery = new FakeBattery()
    installBatteryMock(battery)
    const removeSpy = vi.spyOn(battery, 'removeEventListener')
    const { unmount } = renderHook(() => useBattery())
    await act(async () => {})
    unmount()
    expect(removeSpy).toHaveBeenCalledWith('chargingchange', expect.any(Function))
    expect(removeSpy).toHaveBeenCalledWith('levelchange', expect.any(Function))
    expect(removeSpy).toHaveBeenCalledWith('chargingtimechange', expect.any(Function))
    expect(removeSpy).toHaveBeenCalledWith('dischargingtimechange', expect.any(Function))
  })

  it('reports unsupported when getBattery rejects', async () => {
    Object.defineProperty(window.navigator, 'getBattery', {
      configurable: true,
      value: vi.fn(() => Promise.reject(new Error('denied'))),
    })
    const { result } = renderHook(() => useBattery())
    await act(async () => {})
    expect(result.current.supported).toBe(false)
  })
})
