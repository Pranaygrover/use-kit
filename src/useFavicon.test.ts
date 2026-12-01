import { renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useFavicon } from './useFavicon'

function iconLink(): HTMLLinkElement | null {
  return document.querySelector<HTMLLinkElement>('link[rel~="icon"]')
}

describe('useFavicon', () => {
  beforeEach(() => {
    document.head.innerHTML = ''
  })
  afterEach(() => {
    document.head.innerHTML = ''
  })

  it('creates a favicon link with the given href when none exists', () => {
    renderHook(() => useFavicon('/favicon.ico'))
    const link = iconLink()
    expect(link).not.toBeNull()
    expect(link?.getAttribute('href')).toBe('/favicon.ico')
    expect(link?.getAttribute('rel')).toBe('icon')
  })

  it('removes the created link on unmount', () => {
    const { unmount } = renderHook(() => useFavicon('/favicon.ico'))
    expect(iconLink()).not.toBeNull()
    unmount()
    expect(iconLink()).toBeNull()
  })

  it('updates the href when it changes', () => {
    const { rerender } = renderHook(({ href }) => useFavicon(href), {
      initialProps: { href: '/a.ico' },
    })
    expect(iconLink()?.getAttribute('href')).toBe('/a.ico')
    rerender({ href: '/b.ico' })
    expect(iconLink()?.getAttribute('href')).toBe('/b.ico')
    // Still a single link element.
    expect(document.querySelectorAll('link[rel~="icon"]')).toHaveLength(1)
  })

  it('restores the previous href on unmount when one existed', () => {
    const existing = document.createElement('link')
    existing.rel = 'icon'
    existing.href = '/original.ico'
    document.head.appendChild(existing)

    const { unmount } = renderHook(() => useFavicon('/new.ico'))
    expect(iconLink()?.getAttribute('href')).toBe('/new.ico')
    // The hook reuses the existing element instead of creating one.
    expect(iconLink()).toBe(existing)
    unmount()
    expect(iconLink()).toBe(existing)
    expect(iconLink()?.getAttribute('href')).toBe('/original.ico')
  })

  it('restores the previous href even after the href changed', () => {
    const existing = document.createElement('link')
    existing.rel = 'icon'
    existing.href = '/original.ico'
    document.head.appendChild(existing)

    const { rerender, unmount } = renderHook(
      ({ href }) => useFavicon(href),
      { initialProps: { href: '/a.ico' } },
    )
    rerender({ href: '/b.ico' })
    expect(iconLink()?.getAttribute('href')).toBe('/b.ico')
    unmount()
    expect(iconLink()?.getAttribute('href')).toBe('/original.ico')
  })
})
