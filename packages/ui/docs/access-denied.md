# AccessDenied

`import { AccessDenied } from '@avalancheteam1/ui/access-denied'`

| Prop | Type | Notes |
| --- | --- | --- |
| `title`, `description` | `ReactNode` | English defaults |
| `onBack` | `() => void` | Back as a button |
| `backHref` | `string` | Back as a link |
| `backRender` | `ReactElement` | Router link used instead of `<a>` |
| `backLabel` | `string` | |
| `titleAs` | `'h1' \| 'h2' \| 'h3'` | Title element, default `h1` |
| `icon` | `ReactNode` | Decorative, above the title (e.g. a lock) |

```tsx
<AccessDenied backHref="/" backLabel="Home" />
```
