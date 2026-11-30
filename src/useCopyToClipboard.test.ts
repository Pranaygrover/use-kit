import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useCopyToClipboard } from './useCopyToClipboard'

const clipboardDescriptor = Object.getOwnPropertyDescriptor(
  window.navigator,
  'clipboard',
)
const execCommandDescriptor = Object.getOwnPropertyDescriptor(
  document,
  'execCommand',
)

function stubClipboard(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(window.navigator, 'clipboard', {
    configurable: true,
    value: { writeText: vi.fn(writeText) },
  })
  return window.navigator.clipboard as unknown as {
    writeText: ReturnType<typeof vi.fn>
  }
}

function removeClipboard() {
  Object.defineProperty(window.navigator, 'clipboard', {
    configurable: true,
    value: undefined,
  })
}

// jsdom has no document.execCommand, so install a mock for it before the
// hook's fallback can call it.
function stubExecCommand(impl: () => boolean) {
  const mock = vi.fn(impl)
  Object.defineProperty(document, 'execCommand', {
    configurable: true,
    value: mock,
  })
  return mock
}

afterEach(() => {
  if (clipboardDescriptor) {
    Object.defineProperty(window.navigator, 'clipboard', clipboardDescriptor)
  } else {
    // jsdom ships no clipboard property of its own; drop the stub.
    delete (window.navigator as unknown as Record<string, unknown>).clipboard
  }
  if (execCommandDescriptor) {
    Object.defineProperty(document, 'execCommand', execCommandDescriptor)
  } else {
    delete (document as unknown as Record<string, unknown>).execCommand
  }
  vi.restoreAllMocks()
})

describe('useCopyToClipboard', () => {
  it('returns null before anything is copied', () => {
    stubClipboard(() => Promise.resolve())
    const { result } = renderHook(() => useCopyToClipboard())
    expect(result.current[0]).toBeNull()
  })

  it('copies via the Clipboard API and reports the copied text', async () => {
    const clipboard = stubClipboard(() => Promise.resolve())
    const { result } = renderHook(() => useCopyToClipboard())
    let ok: boolean | undefined
    await act(async () => {
      ok = await result.current[1]('hello')
    })
    expect(ok).toBe(true)
    expect(clipboard.writeText).toHaveBeenCalledWith('hello')
    expect(result.current[0]).toBe('hello')
  })

  it('falls back to execCommand when writeText rejects', async () => {
    stubClipboard(() => Promise.reject(new Error('denied')))
    stubExecCommand(() => true)
    const { result } = renderHook(() => useCopyToClipboard())
    let ok: boolean | undefined
    await act(async () => {
      ok = await result.current[1]('fallback text')
    })
    expect(ok).toBe(true)
    expect(document.execCommand).toHaveBeenCalledWith('copy')
    expect(result.current[0]).toBe('fallback text')
  })

  it('falls back to execCommand when the Clipboard API is missing', async () => {
    removeClipboard()
    stubExecCommand(() => true)
    const { result } = renderHook(() => useCopyToClipboard())
    let ok: boolean | undefined
    await act(async () => {
      ok = await result.current[1]('legacy')
    })
    expect(ok).toBe(true)
    expect(document.execCommand).toHaveBeenCalledWith('copy')
    expect(result.current[0]).toBe('legacy')
  })

  it('returns false when both the Clipboard API and the fallback fail', async () => {
    stubClipboard(() => Promise.reject(new Error('denied')))
    stubExecCommand(() => false)
    const { result } = renderHook(() => useCopyToClipboard())
    let ok: boolean | undefined
    await act(async () => {
      ok = await result.current[1]('nope')
    })
    expect(ok).toBe(false)
    expect(result.current[0]).toBeNull()
  })

  it('returns false when the fallback throws', async () => {
    removeClipboard()
    stubExecCommand(() => {
      throw new Error('unsupported')
    })
    const { result } = renderHook(() => useCopyToClipboard())
    let ok: boolean | undefined
    await act(async () => {
      ok = await result.current[1]('nope')
    })
    expect(ok).toBe(false)
    expect(result.current[0]).toBeNull()
  })

  it('keeps the previous copied text after a failed copy', async () => {
    const clipboard = stubClipboard(() => Promise.resolve())
    const { result } = renderHook(() => useCopyToClipboard())
    await act(async () => {
      await result.current[1]('first')
    })
    expect(result.current[0]).toBe('first')
    clipboard.writeText.mockRejectedValueOnce(new Error('denied'))
    stubExecCommand(() => false)
    let ok: boolean | undefined
    await act(async () => {
      ok = await result.current[1]('second')
    })
    expect(ok).toBe(false)
    expect(result.current[0]).toBe('first')
  })
})
