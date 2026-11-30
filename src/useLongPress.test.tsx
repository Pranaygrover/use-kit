import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useLongPress, type UseLongPressOptions } from './useLongPress'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

function TestComponent({
  onLongPress,
  options,
}: {
  onLongPress: () => void
  options?: UseLongPressOptions
}) {
  const [ref, pressing] = useLongPress(onLongPress, options)
  return (
    <div ref={ref} data-testid="pressable">
      {pressing ? 'pressing' : 'idle'}
    </div>
  )
}

describe('useLongPress', () => {
  it('does not fire before the delay elapses', () => {
    const handler = vi.fn()
    const { getByTestId } = render(<TestComponent onLongPress={handler} />)
    fireEvent.mouseDown(getByTestId('pressable'))
    act(() => {
      vi.advanceTimersByTime(499)
    })
    expect(handler).not.toHaveBeenCalled()
  })

  it('fires the callback once the press is held for the default delay', () => {
    const handler = vi.fn()
    const { getByTestId } = render(<TestComponent onLongPress={handler} />)
    fireEvent.mouseDown(getByTestId('pressable'))
    act(() => {
      vi.advanceTimersByTime(500)
    })
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('fires only once even when held far past the delay', () => {
    const handler = vi.fn()
    const { getByTestId } = render(<TestComponent onLongPress={handler} />)
    fireEvent.mouseDown(getByTestId('pressable'))
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('reports pressing while held and idle after release', () => {
    const handler = vi.fn()
    const { getByTestId } = render(<TestComponent onLongPress={handler} />)
    const target = getByTestId('pressable')
    expect(target.textContent).toBe('idle')
    fireEvent.mouseDown(target)
    expect(target.textContent).toBe('pressing')
    fireEvent.mouseUp(target)
    expect(target.textContent).toBe('idle')
  })

  it('does not fire when released early and calls onCancel', () => {
    const handler = vi.fn()
    const onCancel = vi.fn()
    const { getByTestId } = render(
      <TestComponent onLongPress={handler} options={{ onCancel }} />,
    )
    const target = getByTestId('pressable')
    fireEvent.mouseDown(target)
    act(() => {
      vi.advanceTimersByTime(200)
    })
    fireEvent.mouseUp(target)
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(handler).not.toHaveBeenCalled()
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('does not call onCancel when the callback already fired', () => {
    const handler = vi.fn()
    const onCancel = vi.fn()
    const { getByTestId } = render(
      <TestComponent onLongPress={handler} options={{ onCancel }} />,
    )
    const target = getByTestId('pressable')
    fireEvent.mouseDown(target)
    act(() => {
      vi.advanceTimersByTime(500)
    })
    fireEvent.mouseUp(target)
    expect(handler).toHaveBeenCalledTimes(1)
    expect(onCancel).not.toHaveBeenCalled()
  })

  it('respects a custom delay', () => {
    const handler = vi.fn()
    const { getByTestId } = render(
      <TestComponent onLongPress={handler} options={{ delay: 1000 }} />,
    )
    fireEvent.mouseDown(getByTestId('pressable'))
    act(() => {
      vi.advanceTimersByTime(999)
    })
    expect(handler).not.toHaveBeenCalled()
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('calls onStart when the press starts', () => {
    const handler = vi.fn()
    const onStart = vi.fn()
    const { getByTestId } = render(
      <TestComponent onLongPress={handler} options={{ onStart }} />,
    )
    fireEvent.mouseDown(getByTestId('pressable'))
    expect(onStart).toHaveBeenCalledTimes(1)
    expect(handler).not.toHaveBeenCalled()
  })

  it('fires again on a second long press', () => {
    const handler = vi.fn()
    const { getByTestId } = render(<TestComponent onLongPress={handler} />)
    const target = getByTestId('pressable')
    fireEvent.mouseDown(target)
    act(() => {
      vi.advanceTimersByTime(500)
    })
    fireEvent.mouseUp(target)
    fireEvent.mouseDown(target)
    act(() => {
      vi.advanceTimersByTime(500)
    })
    expect(handler).toHaveBeenCalledTimes(2)
  })

  it('always calls the latest callback', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { getByTestId, rerender } = render(
      <TestComponent onLongPress={first} />,
    )
    rerender(<TestComponent onLongPress={second} />)
    fireEvent.mouseDown(getByTestId('pressable'))
    act(() => {
      vi.advanceTimersByTime(500)
    })
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('does not fire after unmount', () => {
    const handler = vi.fn()
    const { getByTestId, unmount } = render(
      <TestComponent onLongPress={handler} />,
    )
    fireEvent.mouseDown(getByTestId('pressable'))
    unmount()
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(handler).not.toHaveBeenCalled()
  })
})
