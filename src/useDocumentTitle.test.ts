import { renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { useDocumentTitle } from './useDocumentTitle'

afterEach(() => {
  document.title = ''
})

describe('useDocumentTitle', () => {
  it('sets document.title while mounted', () => {
    document.title = 'Original'
    renderHook(() => useDocumentTitle('Inbox (3) — use-kit'))
    expect(document.title).toBe('Inbox (3) — use-kit')
  })

  it('updates document.title when the title changes', () => {
    const { rerender } = renderHook(
      ({ title }) => useDocumentTitle(title),
      { initialProps: { title: 'First' } },
    )
    expect(document.title).toBe('First')
    rerender({ title: 'Second' })
    expect(document.title).toBe('Second')
  })

  it('restores the previous title on unmount', () => {
    document.title = 'Original'
    const { unmount } = renderHook(() => useDocumentTitle('Temporary'))
    expect(document.title).toBe('Temporary')
    unmount()
    expect(document.title).toBe('Original')
  })

  it('restores the original title on unmount even after the title changed', () => {
    document.title = 'Original'
    const { rerender, unmount } = renderHook(
      ({ title }) => useDocumentTitle(title),
      { initialProps: { title: 'First' } },
    )
    rerender({ title: 'Second' })
    expect(document.title).toBe('Second')
    unmount()
    expect(document.title).toBe('Original')
  })
})
