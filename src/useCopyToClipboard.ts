import { useCallback, useState } from 'react'

async function legacyCopy(text: string): Promise<boolean> {
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'absolute'
    textarea.style.left = '-9999px'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}

/**
 * Copies text to the clipboard. Returns the last successfully copied
 * text (or `null` before anything is copied) and a `copy` function that
 * resolves to `true` on success. Uses the async Clipboard API when
 * available and falls back to the classic `execCommand` trick.
 */
export function useCopyToClipboard(): [
  string | null,
  (text: string) => Promise<boolean>,
] {
  const [copiedText, setCopiedText] = useState<string | null>(null)

  const copy = useCallback(async (text: string): Promise<boolean> => {
    try {
      if (
        typeof navigator !== 'undefined' &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === 'function'
      ) {
        await navigator.clipboard.writeText(text)
        setCopiedText(text)
        return true
      }
    } catch {
      // The Clipboard API failed (e.g. permission denied) — fall
      // through to the legacy fallback below instead of giving up.
    }
    const ok = await legacyCopy(text)
    if (ok) setCopiedText(text)
    return ok
  }, [])

  return [copiedText, copy]
}
