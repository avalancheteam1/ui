# Input

`import { Input } from '@avalancheteam1/ui/input'`

| Prop | Type | Notes |
| --- | --- | --- |
| `size` | `'sm' \| 'md' \| 'lg'` | Default `md` |
| `leading` / `trailing` | `ReactNode` | Icon or short text inside the field (decorative unless interactive); the wrapper `span` becomes the visible control (border, focus ring, height) and the adornments take their natural width, so `https://` never overlaps the value; clicking them focuses the input |
| `inputClassName` | `string` | Always lands on the `<input>` (text alignment, font). `className` always styles the outermost element: the `<input>` without `leading`/`trailing`, the wrapper with them (use it for size and layout) |
| `invalid` | `boolean` | Alias for `aria-invalid` |
| `onValueChange` | `(value: string) => void` | Called alongside `onChange` |
| (all `<input>` attributes) | | |

`type` presets (own props win): `email` sets `autoComplete`, `inputMode`, `spellCheck={false}`, `autoCapitalize="none"` and placeholder `name@example.com`; `url` sets `inputMode`, `spellCheck`, `autoCapitalize` and placeholder `https://…`; `tel` sets `autoComplete` and `inputMode`.

```tsx
<Field label="Email"><Input type="email" placeholder="ada@example.com" /></Field>
```

`labels` overrides the strings of this component per instance (keys `urlPlaceholder`; precedence: defaults, `LabelsProvider`, `labels`).
