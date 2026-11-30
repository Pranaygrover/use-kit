import { renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useRaf } from './useRaf'

// jsdom has no requestAnimationFrame, so the tests install a controllable
// stand-in: scheduled callbacks sit in a map until `runFrame` fires them.
let rafCallbacks: Map<number, FrameRequestCallback>
let nextRafId: number

function runFrame(time: number) {
  const callbacks = [...rafCallbacks.values()]
  rafCallbacks.clear()
  callbacks.forEach(callback => callback(time))
}

beforeEach(() => {
  rafCallbacks = new Map()
  nextRafId = 0
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    const id = ++nextRafId
    rafCallbacks.set(id, callback)
    return id
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => {
    rafCallbacks.delete(id)
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('useRaf', () => {
  it('calls the callback on every frame with the timestamp', () => {
    const callback = vi.fn()
    renderHook(() => useRaf(callback))
    expect(callback).not.toHaveBeenCalled()
    runFrame(16)
    expect(callback).toHaveBeenCalledTimes(1)
    expect(callback).toHaveBeenLastCalledWith(16)
    runFrame(32)
    expect(callback).toHaveBeenCalledTimes(2)
    expect(callback).toHaveBeenLastCalledWith(32)
  })

  it('always calls the latest callback without restarting the loop', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { rerender } = renderHook(({ fn }) => useRaf(fn), {
      initialProps: { fn: first },
    })
    rerender({ fn: second })
    runFrame(16)
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
    expect(second).toHaveBeenCalledWith(16)
  })

  it('does not schedule frames while inactive', () => {
    const callback = vi.fn()
    renderHook(() => useRaf(callback, false))
    expect(rafCallbacks.size).toBe(0)
    runFrame(16)
    expect(callback).not.toHaveBeenCalled()
  })

  it('stops scheduling when deactivated', () => {
    const callback = vi.fn()
    const { rerender } = renderHook(({ active }) => useRaf(callback, active), {
      initialProps: { active: true },
    })
    runFrame(16)
    expect(callback).toHaveBeenCalledTimes(1)
    rerender({ active: false })
    // The pending frame was cancelled, so nothing more runs.
    expect(rafCallbacks.size).toBe(0)
    runFrame(32)
    expect(callback).toHaveBeenCalledTimes(1)
  })

  it('resumes scheduling when reactivated', () => {
    const callback = vi.fn()
    const { rerender } = renderHook(({ active }) => useRaf(callback, active), {
      initialProps: { active: false },
    })
    rerender({ active: true })
    runFrame(16)
    expect(callback).toHaveBeenCalledTimes(1)
  })

  it('cancels the pending frame on unmount', () => {
    const callback = vi.fn()
    const { unmount } = renderHook(() => useRaf(callback))
    expect(rafCallbacks.size).toBe(1)
    unmount()
    expect(rafCallbacks.size).toBe(0)
    runFrame(16)
    expect(callback).not.toHaveBeenCalled()
  })

  it('does nothing when requestAnimationFrame is unavailable', () => {
    vi.stubGlobal('requestAnimationFrame', undefined)
    const callback = vi.fn()
    expect(() => renderHook(() => useRaf(callback))).not.toThrow()
    expect(callback).not.toHaveBeenCalled()
  })
})
