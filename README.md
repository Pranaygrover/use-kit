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
- `useDebounce` — debounce a fast-changing value
- `useLocalStorage` — state persisted to `localStorage`
- `usePrevious` — the previous render's value
- `useInterval` — declarative `setInterval` that always calls the latest callback

## Development

```bash
npm install
npm test        # run the Vitest suite once
npm run build   # bundle ESM + CJS + type declarations into dist/
npm run typecheck
```

## License

MIT
