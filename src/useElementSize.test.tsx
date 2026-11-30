import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useElementSize } from './useElementSize'

interface SizeEntry {
  contentRect: { width: number; height: number }
}

type ResizeCallback = (entries: SizeEntry[]) => void

class ResizeObserverMock {
  static instances: ResizeObserverMock[] = []
  callback: ResizeCallback
  observed: Element[] = []
  disconnected = false

  constructor(callback: ResizeCallback) {
    this.callback = callback
    ResizeObserverMock.instances.push(this)
  }

  observe = (element: Element) => {
    this.observed.push(element)
  }

  unobserve = () => {}

  disconnect = () => {
    this.disconnected = true
  }
}

function TestComponent() {
  const [ref, size] = useElementSize<HTMLDivElement>()
  return (
    <div ref={ref} data-testid="target">
      {size.width}x{size.height}
    </div>
  )
}

function DefaultTypeComponent() {
  const [ref, size] = useElementSize()
  return (
    <div ref={ref} data-testid="default-target">
      {size.width}x{size.height}
    </div>
  )
}

beforeEach(() => {
  ResizeObserverMock.instances = []
  vi.stubGlobal('ResizeObserver', ResizeObserverMock)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('useElementSize', () => {
  it('starts at 0x0', () => {
    const { getByTestId } = render(<TestComponent />)
    expect(getByTestId('target').textContent).toBe('0x0')
  })

  it('updates the size when the observer fires', () => {
    const { getByTestId } = render(<TestComponent />)
    const observer = ResizeObserverMock.instances[0]
    act(() => {
      observer.callback([{ contentRect: { width: 120, height: 80 } }])
    })
    expect(getByTestId('target').textContent).toBe('120x80')
  })

  it('updates again on a later measurement', () => {
    const { getByTestId } = render(<TestComponent />)
    const observer = ResizeObserverMock.instances[0]
    act(() => {
      observer.callback([{ contentRect: { width: 120, height: 80 } }])
    })
    act(() => {
      observer.callback([{ contentRect: { width: 300, height: 150 } }])
    })
    expect(getByTestId('target').textContent).toBe('300x150')
  })

  it('observes the attached element', () => {
    const { getByTestId } = render(<TestComponent />)
    const observer = ResizeObserverMock.instances[0]
    expect(observer.observed).toEqual([getByTestId('target')])
  })

  it('disconnects the observer on unmount', () => {
    const { unmount } = render(<TestComponent />)
    const observer = ResizeObserverMock.instances[0]
    unmount()
    expect(observer.disconnected).toBe(true)
  })

  it('stays at 0x0 when ResizeObserver is unavailable', () => {
    vi.unstubAllGlobals()
    const { getByTestId } = render(<TestComponent />)
    expect(getByTestId('target').textContent).toBe('0x0')
  })

  it('works with the default element type', () => {
    const { getByTestId } = render(<DefaultTypeComponent />)
    const observer = ResizeObserverMock.instances[0]
    act(() => {
      observer.callback([{ contentRect: { width: 64, height: 32 } }])
    })
    expect(getByTestId('default-target').textContent).toBe('64x32')
  })
})
