import { useCallback, useMemo, useState } from 'react'
import type { ChangeEvent } from 'react'

export interface UseFormResult<T extends Record<string, unknown>> {
  /** The current form values. */
  values: T
  /** Set one field by name. */
  setValue: <K extends keyof T>(name: K, value: T[K]) => void
  /** Merge a partial set of fields into the values. */
  setValues: (partial: Partial<T>) => void
  /**
   * Drop-in `onChange` handler for text, number, select and checkbox
   * inputs — reads `event.target.name` and the right value for the
   * input type (`checked` for checkboxes, a number for `type="number"`).
   */
  handleChange: (
    event: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => void
  /** Reset all values back to the initial values. */
  reset: () => void
  /** Whether any value differs from the initial values. */
  isDirty: boolean
}

/**
 * Controlled form state for a flat object of values. `handleChange`
 * wires straight onto inputs, `setValue` updates a single field, and
 * `reset` restores the initial values. Values are compared shallowly
 * for `isDirty`.
 */
export function useForm<T extends Record<string, unknown>>(
  initialValues: T,
): UseFormResult<T> {
  const [values, setValuesState] = useState<T>(initialValues)

  const setValue = useCallback(
    <K extends keyof T>(name: K, value: T[K]) => {
      setValuesState(prev => ({ ...prev, [name]: value }))
    },
    [],
  )

  const setValues = useCallback((partial: Partial<T>) => {
    setValuesState(prev => ({ ...prev, ...partial }))
  }, [])

  const handleChange = useCallback(
    (
      event: ChangeEvent<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >,
    ) => {
      const { name, type } = event.target
      if (!name) return
      let value: unknown
      if (type === 'checkbox') {
        value = (event.target as HTMLInputElement).checked
      } else if (type === 'number') {
        const raw = event.target.value
        value = raw === '' ? '' : Number(raw)
      } else {
        value = event.target.value
      }
      setValuesState(prev => ({ ...prev, [name]: value }))
    },
    [],
  )

  const reset = useCallback(() => setValuesState(initialValues), [initialValues])

  const isDirty = useMemo(
    () =>
      (Object.keys(initialValues) as (keyof T)[]).some(
        key => values[key] !== initialValues[key],
      ),
    [values, initialValues],
  )

  return { values, setValue, setValues, handleChange, reset, isDirty }
}
