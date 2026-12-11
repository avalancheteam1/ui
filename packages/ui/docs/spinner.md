# Spinner

`import { Spinner } from '@avalancheteam1/ui/spinner'`

| Prop | Type | Notes |
| --- | --- | --- |
| `size` | `'sm' \| 'md' \| 'lg'` | Default `md` |
| `className` | `string` | Sizes via the wrapper, e.g. `size-3` overrides `size` |
| `label` | `string` | Screen-reader text, default `Loading`; `role="status"` |

```tsx
<Spinner label="Loading members" />
```
