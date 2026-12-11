# Hooks

`import { useDebouncedValue, useMediaQuery, useCopy, useDiscardGuard, useSelection, toggleIn } from '@avalancheteam1/ui/hooks'`

Small client-side hooks the components are built from. Plain React, no provider. Safe to render on the server.

| Hook | Returns |
| --- | --- |
| `useDebouncedValue(value, delayMs)` | `value`, updated after it was stable for `delayMs` |
| `useMediaQuery(query)` | `boolean`; `false` on the server and during hydration, then live |
| `useCopy({ resetMs? })` | `{ copy(text): Promise<boolean>, status }`; `status` is `'idle' \| 'copied' \| 'failed'`, back to idle after `resetMs` (default 2000) |
| `useDiscardGuard(dirty, message?)` | nothing; while `dirty`, reloading or leaving the page asks the browser to confirm |
| `useSelection(initial?)` | `{ selected, isSelected, toggle, set, clear, toggleAll }` over string ids |
| `toggleIn(set, value)` | a new `Set` with `value` added or removed |

`useDiscardGuard` only covers leaving the page (`beforeunload`; browsers show their own text and ignore `message`). Closing a Dialog with unsaved changes is handled by Dialog's `dirty` prop. `useSelection`'s `toggleAll(ids)` selects all `ids`, or clears them when all are selected already.

```tsx
const query = useDebouncedValue(text, 300)
const wide = useMediaQuery('(min-width: 768px)')
const { copy, status } = useCopy()
const { selected, isSelected, toggle, toggleAll, clear } = useSelection<string>()
useDiscardGuard(form.isDirty)
```
