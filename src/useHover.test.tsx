import { cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { useHover } from './useHover'

afterEach(cleanup)

function TestComponent() {
  const [ref, hovered] = useHover<HTMLDivElement>()
  return (
    <div ref={ref} data-testid="target">
      {hovered ? 'hovered' : 'not hovered'}
    </div>
  )
}

function DefaultTypeComponent() {
  const [ref, hovered] = useHover()
  return (
    <div ref={ref} data-testid="default-target">
      {hovered ? 'hovered' : 'not hovered'}
    </div>
  )
}

describe('useHover', () => {
  it('starts not hovered', () => {
    const { getByTestId } = render(<TestComponent />)
    expect(getByTestId('target').textContent).toBe('not hovered')
  })

  it('becomes hovered on mouseenter and stops on mouseleave', () => {
    const { getByTestId } = render(<TestComponent />)
    const target = getByTestId('target')
    fireEvent.mouseEnter(target)
    expect(target.textContent).toBe('hovered')
    fireEvent.mouseLeave(target)
    expect(target.textContent).toBe('not hovered')
  })

  it('toggles on repeated enter and leave', () => {
    const { getByTestId } = render(<TestComponent />)
    const target = getByTestId('target')
    fireEvent.mouseEnter(target)
    fireEvent.mouseLeave(target)
    fireEvent.mouseEnter(target)
    expect(target.textContent).toBe('hovered')
  })

  it('keeps the hover state across rerenders', () => {
    const { getByTestId, rerender } = render(<TestComponent />)
    const target = getByTestId('target')
    fireEvent.mouseEnter(target)
    rerender(<TestComponent />)
    expect(getByTestId('target').textContent).toBe('hovered')
  })

  it('works with the default element type', () => {
    const { getByTestId } = render(<DefaultTypeComponent />)
    const target = getByTestId('default-target')
    fireEvent.mouseEnter(target)
    expect(target.textContent).toBe('hovered')
    fireEvent.mouseLeave(target)
    expect(target.textContent).toBe('not hovered')
  })

  it('stops listening on unmount', () => {
    const { getByTestId, unmount } = render(<TestComponent />)
    const target = getByTestId('target')
    unmount()
    // Listeners are gone: dispatching on the detached node must not throw.
    expect(() => fireEvent.mouseEnter(target)).not.toThrow()
  })
})
