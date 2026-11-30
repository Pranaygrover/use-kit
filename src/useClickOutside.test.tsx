import { cleanup, fireEvent, render } from '@testing-library/react'
import { useRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useClickOutside } from './useClickOutside'

afterEach(cleanup)

function TestComponent({ onOutside }: { onOutside: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useClickOutside(ref, onOutside)
  return (
    <div ref={ref} data-testid="inside">
      <button data-testid="inner-button">inside</button>
    </div>
  )
}

describe('useClickOutside', () => {
  it('calls the handler when clicking outside the element', () => {
    const handler = vi.fn()
    render(<TestComponent onOutside={handler} />)
    fireEvent.mouseDown(document.body)
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('calls the handler on touchstart outside the element', () => {
    const handler = vi.fn()
    render(<TestComponent onOutside={handler} />)
    fireEvent.touchStart(document.body)
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('does not call the handler when clicking inside the element', () => {
    const handler = vi.fn()
    const { getByTestId } = render(<TestComponent onOutside={handler} />)
    fireEvent.mouseDown(getByTestId('inside'))
    fireEvent.mouseDown(getByTestId('inner-button'))
    expect(handler).not.toHaveBeenCalled()
  })

  it('does not call the handler on touchstart inside the element', () => {
    const handler = vi.fn()
    const { getByTestId } = render(<TestComponent onOutside={handler} />)
    fireEvent.touchStart(getByTestId('inner-button'))
    expect(handler).not.toHaveBeenCalled()
  })

  it('always calls the latest handler', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { rerender } = render(<TestComponent onOutside={first} />)
    rerender(<TestComponent onOutside={second} />)
    fireEvent.mouseDown(document.body)
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('stops listening on unmount', () => {
    const handler = vi.fn()
    const { unmount } = render(<TestComponent onOutside={handler} />)
    unmount()
    fireEvent.mouseDown(document.body)
    fireEvent.touchStart(document.body)
    expect(handler).not.toHaveBeenCalled()
  })
})
