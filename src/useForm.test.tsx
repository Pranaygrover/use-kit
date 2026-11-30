import { cleanup, fireEvent, render } from '@testing-library/react'
import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { useForm } from './useForm'

afterEach(() => cleanup())

const INITIAL = { name: '', age: 0, subscribed: false }

function Form() {
  const { values, handleChange } = useForm(INITIAL)
  return (
    <form>
      <input
        name="name"
        value={values.name}
        onChange={handleChange}
        data-testid="name"
      />
      <input
        name="age"
        type="number"
        value={values.age}
        onChange={handleChange}
        data-testid="age"
      />
      <input
        name="subscribed"
        type="checkbox"
        checked={values.subscribed}
        onChange={handleChange}
        data-testid="subscribed"
      />
      <output data-testid="values">{JSON.stringify(values)}</output>
    </form>
  )
}

describe('useForm', () => {
  it('starts with the initial values and is not dirty', () => {
    const { result } = renderHook(() => useForm(INITIAL))
    expect(result.current.values).toEqual(INITIAL)
    expect(result.current.isDirty).toBe(false)
  })

  it('updates a single field with setValue', () => {
    const { result } = renderHook(() => useForm(INITIAL))
    act(() => result.current.setValue('name', 'Ada'))
    expect(result.current.values).toEqual({
      name: 'Ada',
      age: 0,
      subscribed: false,
    })
    expect(result.current.isDirty).toBe(true)
  })

  it('merges a partial set of fields with setValues', () => {
    const { result } = renderHook(() => useForm(INITIAL))
    act(() => result.current.setValues({ age: 36, subscribed: true }))
    expect(result.current.values).toEqual({
      name: '',
      age: 36,
      subscribed: true,
    })
  })

  it('resets back to the initial values', () => {
    const { result } = renderHook(() => useForm(INITIAL))
    act(() => result.current.setValue('name', 'Ada'))
    expect(result.current.isDirty).toBe(true)
    act(() => result.current.reset())
    expect(result.current.values).toEqual(INITIAL)
    expect(result.current.isDirty).toBe(false)
  })

  it('updates text inputs through handleChange', () => {
    const { getByTestId } = render(<Form />)
    fireEvent.change(getByTestId('name'), { target: { value: 'Ada' } })
    expect(JSON.parse(getByTestId('values').textContent ?? '')).toEqual({
      name: 'Ada',
      age: 0,
      subscribed: false,
    })
  })

  it('parses number inputs to numbers through handleChange', () => {
    const { getByTestId } = render(<Form />)
    fireEvent.change(getByTestId('age'), { target: { value: '42' } })
    expect(JSON.parse(getByTestId('values').textContent ?? '').age).toBe(42)
  })

  it('reads the checked state for checkboxes through handleChange', () => {
    const { getByTestId } = render(<Form />)
    fireEvent.click(getByTestId('subscribed'))
    expect(JSON.parse(getByTestId('values').textContent ?? '').subscribed).toBe(
      true,
    )
  })

  it('keeps setValue, setValues, handleChange and reset stable across rerenders', () => {
    const { result, rerender } = renderHook(() => useForm(INITIAL))
    const first = result.current
    rerender()
    const second = result.current
    expect(second.setValue).toBe(first.setValue)
    expect(second.setValues).toBe(first.setValues)
    expect(second.handleChange).toBe(first.handleChange)
    expect(second.reset).toBe(first.reset)
  })
})
