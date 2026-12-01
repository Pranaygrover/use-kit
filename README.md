# use-kit

Production-ready React hooks in TypeScript — tiny, typed, tested.

## Install

```bash
npm install use-kit
```

```tsx
import { useToggle } from 'use-kit'
```

## Hooks

- `useToggle` — boolean state with toggle / set helpers
- `useAsync` — run an async function with status, data and error
- `useCountdown` — countdown timer with start, pause and reset
- `useClickOutside` — run a handler when a press starts outside an element
- `useDebounce` — debounce a fast-changing value
- `useEventListener` — attach a listener that always calls the latest handler
- `useLocalStorage` — state persisted to `localStorage`
- `usePrevious` — the previous render's value
- `useInterval` — declarative `setInterval` that always calls the latest callback
- `useMediaQuery` — live result of a CSS media query
- `useWindowSize` — live viewport size, updating on resize
- `useCopyToClipboard` — copy text to the clipboard, with a fallback
- `useOnlineStatus` — live online/offline status
- `useTimeout` — run a callback once after a delay, cancellable
- `useDocumentTitle` — set document.title, restored on unmount
- `useFetch` — fetch a URL as JSON with loading, data and error
- `useHover` — track whether the pointer is hovering over an element
- `useSessionStorage` — state persisted to `sessionStorage` for the tab session
- `useThrottle` — throttle a fast-changing value to at most one update per delay
- `useKeyPress` — track whether a specific key is currently held down
- `useIsMounted` — stable callback reporting whether the component is mounted
- `useGeolocation` — live device position from `navigator.geolocation`
- `useDarkMode` — dark mode with a persisted preference, follows the system
- `useElementSize` — live element size via `ResizeObserver`
- `useDebouncedCallback` — stable debounced function, always calls the latest callback
- `useUndo` — state with undo, redo and reset
- `useNetworkState` — live online status plus connection details where supported
- `usePageVisibility` — whether the tab is currently visible
- `useScrollPosition` — live window scroll position
- `useLatest` — a ref that always holds the latest value
- `useMousePosition` — live mouse position from `window.mousemove`
- `useQueue` — a FIFO queue held in state, with enqueue / dequeue / peek / clear
- `useRaf` — run a callback on every animation frame, pausable
- `useIsClient` — false on the first render, true once mounted in the browser
- `useIdle` — whether the user has been inactive for at least a timeout
- `useCounter` — numeric counter with increment, decrement, set and reset
- `useArray` — array state with push, pop, insert, update, remove and reset
- `useSet` — a Set held in state, with add, delete, has, toggle and reset
- `useLongPress` — fire a callback when a press is held for a delay
- `useOrientation` — live device orientation, with a viewport fallback
- `useBattery` — live battery status from `navigator.getBattery()`
- `usePermission` — live state of a browser permission
- `useKeyCombo` — whether every key in a combination is currently held down
- `useStepper` — step state for a multi-step flow, with clamped navigation
- `useForm` — controlled form state with a drop-in change handler
- `useMap` — a Map held in state, with set, delete, get, has and reset
- `useBoolean` — boolean state with toggle / set helpers, returned as an object
- `useWhyDidYouUpdate` — dev helper that logs which props changed between renders
- `useDocumentEvent` — attach a listener to document that always calls the latest handler
- `useWindowEvent` — attach a listener to window that always calls the latest handler
- `useIsFirstRender` — whether this is the component's first render
- `useUpdateEffect` — like useEffect, but skips the first render
- `useThrottleValue` — throttle a value with configurable leading/trailing edges
- `useDeepCompareMemo` — keep a stable reference while a value stays deeply equal
- `useFavicon` — set the page favicon, restored on unmount

### useToggle

```tsx
import { useToggle } from 'use-kit'

function Modal() {
  const [open, { toggle, setTrue, setFalse }] = useToggle(false)
  return (
    <>
      <button onClick={toggle}>Toggle</button>
      {open && <div>The modal is open.</div>}
    </>
  )
}
```

### useDebounce

```tsx
import { useState } from 'react'
import { useDebounce } from 'use-kit'

function Search() {
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounce(query, 300)
  // Fetch results only when debouncedQuery changes.
  return <input value={query} onChange={e => setQuery(e.target.value)} />
}
```

### useLocalStorage

```tsx
import { useLocalStorage } from 'use-kit'

function ThemePicker() {
  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>(
    'theme',
    'light',
  )
  return <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>{theme}</button>
}
```

### usePrevious

```tsx
import { usePrevious } from 'use-kit'

function Counter({ count }: { count: number }) {
  const previous = usePrevious(count)
  return (
    <p>
      Count: {count}
      {previous !== undefined && ` (was ${previous})`}
    </p>
  )
}
```

### useInterval

```tsx
import { useState } from 'react'
import { useInterval } from 'use-kit'

function Clock() {
  const [seconds, setSeconds] = useState(0)
  const [running, setRunning] = useState(true)
  useInterval(() => setSeconds(s => s + 1), running ? 1000 : null)
  return <button onClick={() => setRunning(r => !r)}>{seconds}s</button>
}
```

### useMediaQuery

```tsx
import { useMediaQuery } from 'use-kit'

function Layout() {
  const isWide = useMediaQuery('(min-width: 768px)')
  return isWide ? <DesktopNav /> : <MobileNav />
}
```

### useClickOutside

```tsx
import { useRef, useState } from 'react'
import { useClickOutside } from 'use-kit'

function Dropdown() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useClickOutside(ref, () => setOpen(false))
  return (
    <div ref={ref}>
      <button onClick={() => setOpen(o => !o)}>Menu</button>
      {open && <div>Dropdown content</div>}
    </div>
  )
}
```

### useEventListener

```tsx
import { useState } from 'react'
import { useEventListener } from 'use-kit'

function KeyDisplay() {
  const [key, setKey] = useState('')
  useEventListener('keydown', e => setKey(e.key))
  return <p>Last key: {key}</p>
}
```

### useAsync

```tsx
import { useAsync } from 'use-kit'

function UserProfile({ id }: { id: string }) {
  const { status, data, error, execute } = useAsync(
    () => fetch(`/api/users/${id}`).then(r => r.json()),
  )
  if (status === 'pending') return <p>Loading…</p>
  if (status === 'error') return <p>Failed: {String(error)}</p>
  return (
    <div>
      <p>{data?.name}</p>
      <button onClick={execute}>Reload</button>
    </div>
  )
}
```

### useCountdown

```tsx
import { useCountdown } from 'use-kit'

function OtpTimer() {
  const [secondsLeft, { isRunning, start, reset }] = useCountdown(30)
  return (
    <div>
      <p>Resend code in {secondsLeft}s</p>
      {!isRunning && secondsLeft === 0 && (
        <button onClick={() => reset()}>Resend code</button>
      )}
      {!isRunning && secondsLeft > 0 && (
        <button onClick={start}>Start timer</button>
      )}
    </div>
  )
}
```

### useWindowSize

```tsx
import { useWindowSize } from 'use-kit'

function ResponsiveBanner() {
  const { width } = useWindowSize()
  return <p>Viewport width: {width}px</p>
}
```

### useCopyToClipboard

```tsx
import { useCopyToClipboard } from 'use-kit'

function ShareButton({ link }: { link: string }) {
  const [copiedText, copy] = useCopyToClipboard()
  return (
    <button onClick={() => copy(link)}>
      {copiedText === link ? 'Copied!' : 'Copy link'}
    </button>
  )
}
```

### useOnlineStatus

```tsx
import { useOnlineStatus } from 'use-kit'

function ConnectionBanner() {
  const online = useOnlineStatus()
  if (online) return null
  return <p>You are offline — changes will sync when you reconnect.</p>
}
```

### useTimeout

```tsx
import { useState } from 'react'
import { useTimeout } from 'use-kit'

function Toast({ message }: { message: string }) {
  const [visible, setVisible] = useState(true)
  useTimeout(() => setVisible(false), 3000)
  if (!visible) return null
  return <div>{message}</div>
}
```

### useDocumentTitle

```tsx
import { useDocumentTitle } from 'use-kit'

function InboxPage({ unread }: { unread: number }) {
  useDocumentTitle(`Inbox (${unread}) — use-kit`)
  return <p>You have {unread} unread messages.</p>
}
```

### useFetch

```tsx
import { useFetch } from 'use-kit'

function UserCard({ id }: { id: string }) {
  const { data, loading, error, refetch } = useFetch<{ name: string }>(
    `/api/users/${id}`,
  )
  if (loading) return <p>Loading…</p>
  if (error) return <p>Failed to load.</p>
  return (
    <div>
      <p>{data?.name}</p>
      <button onClick={refetch}>Reload</button>
    </div>
  )
}
```

### useHover

```tsx
import { useHover } from 'use-kit'

function HoverCard() {
  const [ref, hovered] = useHover<HTMLDivElement>()
  return (
    <div ref={ref} style={{ background: hovered ? '#eee' : '#fff' }}>
      {hovered ? 'Hovering!' : 'Hover me'}
    </div>
  )
}
```

### useSessionStorage

```tsx
import { useSessionStorage } from 'use-kit'

function CheckoutStep() {
  const [step, setStep] = useSessionStorage('checkout-step', 1)
  return <button onClick={() => setStep(step + 1)}>Step {step} — next</button>
}
```

### useThrottle

```tsx
import { useState } from 'react'
import { useThrottle } from 'use-kit'

function ScrollPosition() {
  const [y, setY] = useState(0)
  const throttledY = useThrottle(y, 200)
  // Update y from a scroll listener; throttledY changes at most 5×/s.
  return <p>Scroll Y: {throttledY}px</p>
}
```

### useKeyPress

```tsx
import { useKeyPress } from 'use-kit'

function SaveHint() {
  const ctrlHeld = useKeyPress('Control')
  const sHeld = useKeyPress('s')
  return <p>{ctrlHeld && sHeld ? 'Saving…' : 'Press Ctrl+S to save'}</p>
}
```

### useIsMounted

```tsx
import { useIsMounted } from 'use-kit'

function UserProfile({ id }: { id: string }) {
  const isMounted = useIsMounted()
  async function load() {
    const user = await fetch(`/api/users/${id}`).then(r => r.json())
    // The component may have unmounted while the request was in flight.
    if (isMounted()) setUser(user)
  }
  return <button onClick={load}>Load user</button>
}
```

### useGeolocation

```tsx
import { useGeolocation } from 'use-kit'

function NearbyCafes() {
  const { loading, latitude, longitude, error } = useGeolocation()
  if (loading) return <p>Locating you…</p>
  if (error) return <p>Location unavailable: {error.message}</p>
  return (
    <p>
      You are at {latitude}, {longitude}
    </p>
  )
}
```

### useDarkMode

```tsx
import { useDarkMode } from 'use-kit'

function ThemeToggle() {
  const [isDark, { toggle }] = useDarkMode()
  return (
    <button onClick={toggle}>
      Switch to {isDark ? 'light' : 'dark'} mode
    </button>
  )
}
```

### useElementSize

```tsx
import { useElementSize } from 'use-kit'

function MeasuredBox() {
  const [ref, { width, height }] = useElementSize<HTMLDivElement>()
  return (
    <div ref={ref}>
      <p>
        Box: {width}×{height}px
      </p>
    </div>
  )
}
```

### useDebouncedCallback

```tsx
import { useState } from 'react'
import { useDebouncedCallback } from 'use-kit'

function Search() {
  const [query, setQuery] = useState('')
  const search = useDebouncedCallback((value: string) => {
    // Runs only after the user stops typing for 300ms.
    fetch(`/api/search?q=${value}`)
  }, 300)
  return (
    <input
      value={query}
      onChange={e => {
        setQuery(e.target.value)
        search(e.target.value)
      }}
    />
  )
}
```

### useUndo

```tsx
import { useUndo } from 'use-kit'

function Editor() {
  const [text, { set, undo, redo, canUndo, canRedo }] = useUndo('')
  return (
    <div>
      <input value={text} onChange={e => set(e.target.value)} />
      <button onClick={undo} disabled={!canUndo}>
        Undo
      </button>
      <button onClick={redo} disabled={!canRedo}>
        Redo
      </button>
    </div>
  )
}
```

### useNetworkState

```tsx
import { useNetworkState } from 'use-kit'

function VideoPlayer() {
  const { online, effectiveType } = useNetworkState()
  if (!online) return <p>You are offline — playback paused.</p>
  // Serve a lighter stream on slow connections.
  const quality = effectiveType === '4g' ? '1080p' : '480p'
  return <p>Streaming in {quality}</p>
}
```

### usePageVisibility

```tsx
import { useEffect, useState } from 'react'
import { usePageVisibility } from 'use-kit'

function Stopwatch() {
  const visible = usePageVisibility()
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    if (!visible) return
    const id = setInterval(() => setSeconds(s => s + 1), 1000)
    return () => clearInterval(id)
  }, [visible])
  return <p>{seconds}s (paused while the tab is hidden)</p>
}
```

### useScrollPosition

```tsx
import { useScrollPosition } from 'use-kit'

function BackToTop() {
  const { y } = useScrollPosition()
  if (y < 400) return null
  return <button onClick={() => window.scrollTo(0, 0)}>Back to top</button>
}
```

### useLatest

```tsx
import { useEffect } from 'react'
import { useLatest } from 'use-kit'

function Logger({ message }: { message: string }) {
  const latestMessage = useLatest(message)
  useEffect(() => {
    // Reads the current message without re-subscribing when it changes.
    const id = setInterval(() => console.log(latestMessage.current), 1000)
    return () => clearInterval(id)
  }, [latestMessage])
  return <p>{message}</p>
}
```

### useMousePosition

```tsx
import { useMousePosition } from 'use-kit'

function CursorFollower() {
  const { x, y } = useMousePosition()
  return (
    <p>
      Cursor: {x}, {y}
    </p>
  )
}
```

### useQueue

```tsx
import { useQueue } from 'use-kit'

function TaskRunner() {
  const [tasks, { enqueue, dequeue, size }] = useQueue<string>(['first'])
  return (
    <div>
      <p>{size} tasks queued</p>
      <button onClick={() => enqueue(`task ${size + 1}`)}>Add task</button>
      <button onClick={() => dequeue()}>Run next</button>
      <ul>
        {tasks.map(task => (
          <li key={task}>{task}</li>
        ))}
      </ul>
    </div>
  )
}
```

### useRaf

```tsx
import { useRef, useState } from 'react'
import { useRaf } from 'use-kit'

function SmoothCounter() {
  const [count, setCount] = useState(0)
  const start = useRef(0)
  const [running, setRunning] = useState(true)
  useRaf(time => {
    if (start.current === 0) start.current = time
    setCount(Math.floor((time - start.current) / 16))
  }, running)
  return (
    <button onClick={() => setRunning(r => !r)}>
      Frames: {count} ({running ? 'running' : 'paused'})
    </button>
  )
}
```

### useIsClient

```tsx
import { useIsClient } from 'use-kit'

function BrowserOnlyMap() {
  const isClient = useIsClient()
  // Render a placeholder on the server so the markup hydrates cleanly.
  if (!isClient) return <p>Loading map…</p>
  return <div>{/* Map widget, which needs `window`. */}</div>
}
```

### useIdle

```tsx
import { useIdle } from 'use-kit'

function AutoLock() {
  const isIdle = useIdle(5 * 60 * 1000)
  if (!isIdle) return <p>Welcome back — you are active.</p>
  return <p>You have been away for 5 minutes — session locked.</p>
}
```

### useCounter

```tsx
import { useCounter } from 'use-kit'

function QuantityPicker() {
  const [count, { increment, decrement, reset }] = useCounter(1, {
    min: 1,
    max: 10,
  })
  return (
    <div>
      <button onClick={() => decrement()}>−</button>
      <span>{count}</span>
      <button onClick={() => increment()}>+</button>
      <button onClick={reset}>Reset</button>
    </div>
  )
}
```

### useArray

```tsx
import { useArray } from 'use-kit'

function TodoList() {
  const [todos, { push, removeAt, clear }] = useArray<string>(['Buy milk'])
  return (
    <div>
      <button onClick={() => push(`Task ${todos.length + 1}`)}>
        Add task
      </button>
      <button onClick={clear}>Clear all</button>
      <ul>
        {todos.map((todo, i) => (
          <li key={todo}>
            {todo} <button onClick={() => removeAt(i)}>Remove</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
```

### useSet

```tsx
import { useSet } from 'use-kit'

function TagPicker() {
  const [tags, { add, toggle, has }] = useSet<string>(['react'])
  return (
    <div>
      {['react', 'typescript', 'css'].map(tag => (
        <button key={tag} onClick={() => toggle(tag)}>
          {tag} {has(tag) ? '✓' : ''}
        </button>
      ))}
      <button onClick={() => add('new-tag')}>Add a tag</button>
      <p>{tags.size} selected</p>
    </div>
  )
}
```

### useLongPress

```tsx
import { useState } from 'react'
import { useLongPress } from 'use-kit'

function HoldToConfirm() {
  const [confirmed, setConfirmed] = useState(false)
  const [ref, pressing] = useLongPress(() => setConfirmed(true), {
    delay: 800,
  })
  return (
    <button ref={ref}>
      {confirmed ? 'Confirmed!' : pressing ? 'Keep holding…' : 'Hold to confirm'}
    </button>
  )
}
```

### useOrientation

```tsx
import { useOrientation } from 'use-kit'

function RotateHint() {
  const { type } = useOrientation()
  if (type.startsWith('landscape')) return null
  return <p>Rotate your device for a wider view.</p>
}
```

### useBattery

```tsx
import { useBattery } from 'use-kit'

function BatteryIndicator() {
  const { supported, charging, level } = useBattery()
  if (!supported) return null
  return (
    <p>
      Battery: {Math.round(level * 100)}% {charging ? '(charging)' : ''}
    </p>
  )
}
```

### usePermission

```tsx
import { usePermission } from 'use-kit'

function LocationButton() {
  const state = usePermission('geolocation')
  return (
    <button disabled={state === 'denied'}>
      {state === 'granted'
        ? 'Find nearby'
        : state === 'prompt'
          ? 'Allow location to find nearby'
          : 'Location unavailable'}
    </button>
  )
}
```

### useKeyCombo

```tsx
import { useKeyCombo } from 'use-kit'

function SaveHint() {
  const saving = useKeyCombo(['Control', 's'])
  return <p>{saving ? 'Saving…' : 'Press Ctrl+S to save'}</p>
}
```

### useStepper

```tsx
import { useStepper } from 'use-kit'

function Checkout() {
  const [step, { next, back, canNext, canBack }] = useStepper([
    'Details',
    'Payment',
    'Confirm',
  ])
  return (
    <div>
      <p>Step {step + 1} of 3</p>
      <button onClick={back} disabled={!canBack}>
        Back
      </button>
      <button onClick={next} disabled={!canNext}>
        Next
      </button>
    </div>
  )
}
```

### useForm

```tsx
import { useForm } from 'use-kit'

function SignupForm() {
  const { values, handleChange, reset, isDirty } = useForm({
    name: '',
    email: '',
  })
  return (
    <form>
      <input name="name" value={values.name} onChange={handleChange} />
      <input name="email" value={values.email} onChange={handleChange} />
      <button type="button" onClick={reset} disabled={!isDirty}>
        Reset
      </button>
    </form>
  )
}
```

### useMap

```tsx
import { useMap } from 'use-kit'

function Scores() {
  const [scores, { set, delete: remove, get }] = useMap<string, number>([
    ['ada', 10],
  ])
  return (
    <>
      <button onClick={() => set('ada', (get('ada') ?? 0) + 1)}>
        Ada: {get('ada')}
      </button>
      <button onClick={() => remove('ada')}>Remove</button>
      <p>{scores.size} players</p>
    </>
  )
}
```

### useBoolean

```tsx
import { useBoolean } from 'use-kit'

function Modal() {
  const { value: open, toggle, setFalse } = useBoolean(false)
  return (
    <>
      <button onClick={toggle}>Toggle</button>
      {open && (
        <div>
          The modal is open.
          <button onClick={setFalse}>Close</button>
        </div>
      )}
    </>
  )
}
```

### useWhyDidYouUpdate

```tsx
import { useWhyDidYouUpdate } from 'use-kit'

function Expensive({ user, items }: { user: User; items: Item[] }) {
  // Logs e.g. `[why-did-you-update] Expensive { items: { from, to } }`
  // whenever a prop changes by reference — nothing on mount, nothing
  // when nothing changed.
  useWhyDidYouUpdate('Expensive', { user, items })
  return <div>{user.name}</div>
}
```

### useDocumentEvent

```tsx
import { useDocumentEvent } from 'use-kit'

function ShortcutHint() {
  useDocumentEvent('keydown', event => {
    if (event.key === 'Escape') closeDialog()
  })
  return <div>Press Escape to close</div>
}
```

### useWindowEvent

```tsx
import { useState } from 'react'
import { useWindowEvent } from 'use-kit'

function ResponsiveBanner() {
  const [isNarrow, setIsNarrow] = useState(window.innerWidth < 640)
  useWindowEvent('resize', () => {
    setIsNarrow(window.innerWidth < 640)
  })
  return <div>{isNarrow ? 'Narrow' : 'Wide'}</div>
}
```

### useIsFirstRender

```tsx
import { useIsFirstRender } from 'use-kit'

function Profile({ name }: { name: string }) {
  const isFirstRender = useIsFirstRender()
  // Show a skeleton only on the very first paint.
  if (isFirstRender) return <p>Loading profile…</p>
  return <p>Hello, {name}.</p>
}
```

### useUpdateEffect

```tsx
import { useState } from 'react'
import { useUpdateEffect } from 'use-kit'

function Autosave({ draft }: { draft: string }) {
  const [saved, setSaved] = useState(false)
  // Saves only after the user edits — never on the initial mount.
  useUpdateEffect(() => {
    setSaved(false)
    const id = setTimeout(() => setSaved(true), 500)
    return () => clearTimeout(id)
  }, [draft])
  return <p>{saved ? 'Saved' : 'Saving…'}</p>
}
```

### useThrottleValue

```tsx
import { useState } from 'react'
import { useThrottleValue } from 'use-kit'

function SearchBox() {
  const [query, setQuery] = useState('')
  // Trailing only: the query updates at most once per 300ms, always
  // with the latest text — no request fires on the first keystroke.
  const throttledQuery = useThrottleValue(query, 300, { leading: false })
  return (
    <>
      <input value={query} onChange={e => setQuery(e.target.value)} />
      <p>Searching for: {throttledQuery}</p>
    </>
  )
}
```

### useDeepCompareMemo

```tsx
import { useEffect } from 'react'
import { useDeepCompareMemo } from 'use-kit'

function UserList({ filter }: { filter: { query: string; page: number } }) {
  // The filter object is rebuilt on every render — but the effect only
  // refires when its contents actually change.
  const stableFilter = useDeepCompareMemo(filter)
  useEffect(() => {
    fetch(`/api/users?query=${stableFilter.query}&page=${stableFilter.page}`)
  }, [stableFilter])
  return null
}
```

### useFavicon

```tsx
import { useFavicon } from 'use-kit'

function UnreadTab({ unread }: { unread: number }) {
  // Show a red-dot favicon while there are unread messages.
  useFavicon(unread > 0 ? '/favicon-alert.ico' : '/favicon.ico')
  return <p>{unread} unread messages.</p>
}
```

## Development

```bash
npm install
npm test        # run the Vitest suite once
npm run build   # bundle ESM + CJS + type declarations into dist/
npm run typecheck
```

## License

MIT
