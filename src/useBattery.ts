import { useEffect, useState } from 'react'

export interface BatteryState {
  /** Whether the Battery API is available in this browser. */
  supported: boolean
  /** Whether the battery is currently charging. */
  charging: boolean
  /** The battery level, from 0 to 1. */
  level: number
  /** Seconds until the battery is fully charged (`Infinity` while discharging). */
  chargingTime: number
  /** Seconds until the battery is empty (`Infinity` while charging). */
  dischargingTime: number
}

/** Minimal shape of the `BatteryManager` object returned by `navigator.getBattery()`. */
interface BatteryManagerLike extends EventTarget {
  charging: boolean
  level: number
  chargingTime: number
  dischargingTime: number
}

type NavigatorWithBattery = Navigator & {
  getBattery?: () => Promise<BatteryManagerLike>
}

const UNSUPPORTED: BatteryState = {
  supported: false,
  charging: false,
  level: 1,
  chargingTime: Infinity,
  dischargingTime: Infinity,
}

function readBattery(battery: BatteryManagerLike): BatteryState {
  return {
    supported: true,
    charging: battery.charging,
    level: battery.level,
    chargingTime: battery.chargingTime,
    dischargingTime: battery.dischargingTime,
  }
}

/**
 * Live battery status from `navigator.getBattery()`. Reports `supported:
 * false` where the Battery API is unavailable (including server
 * rendering) and updates whenever the battery state changes.
 */
export function useBattery(): BatteryState {
  const [state, setState] = useState<BatteryState>(UNSUPPORTED)

  useEffect(() => {
    const getBattery = (navigator as NavigatorWithBattery).getBattery
    if (typeof getBattery !== 'function') return

    let battery: BatteryManagerLike | undefined
    let cancelled = false

    const update = () => {
      if (battery) setState(readBattery(battery))
    }

    getBattery()
      .then(b => {
        if (cancelled) return
        battery = b
        setState(readBattery(b))
        b.addEventListener('chargingchange', update)
        b.addEventListener('levelchange', update)
        b.addEventListener('chargingtimechange', update)
        b.addEventListener('dischargingtimechange', update)
      })
      .catch(() => {
        // getBattery() rejected — treat the API as unavailable.
        if (!cancelled) setState(UNSUPPORTED)
      })

    return () => {
      cancelled = true
      if (battery) {
        battery.removeEventListener('chargingchange', update)
        battery.removeEventListener('levelchange', update)
        battery.removeEventListener('chargingtimechange', update)
        battery.removeEventListener('dischargingtimechange', update)
      }
    }
  }, [])

  return state
}
