# AccessDenied

`import { AccessDenied } from '@avalancheteam1/ui/access-denied'`

| Prop | Type | Notes |
| --- | --- | --- |
| `title`, `description` | `ReactNode` | English defaults |
| `onBack` | `() => void` | Back as a button |
| `backHref` | `string` | Back as a link |
| `backRender` | `ReactElement` | Router link used instead of `<a>` |
| `titleAs` | `'h1' \| 'h2' \| 'h3'` | Title element, default `h1` |
| `icon` | `ReactNode` | Decorative, above the title (e.g. a lock) |
| `backLabel` | `string` | Deprecated: use `labels.back`. |
| `labels` | `LabelsOf<'accessDenied'>` | Per-instance strings (keys `description`, `back`). |

```tsx
<AccessDenied backHref="/" backLabel="Home" />
```

`labels` overrides the strings of this component per instance (keys `description`, `back`; precedence: defaults, `LabelsProvider`, `labels`). Deprecated flat aliases: `backLabel` (use `labels.back`).
