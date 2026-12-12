# TrendChip

`import { TrendChip } from '@avalancheteam1/ui/trend-chip'`

Small change indicator: an arrow, the signed number and a tone. A rise is green and a fall red; `inverse` flips that for values where a rise is bad (cost, churn). 0 is neutral. The direction is in the arrow and the sign, never in the colour alone. A missing or non-finite value renders nothing.

| Prop | Type | Notes |
| --- | --- | --- |
| `value` | `number \| null \| undefined` | The change; required |
| `format` | `(absolute: number) => string` | Formats the absolute value, e.g. `(n) => `${n}%``; default the number |
| `inverse` | `boolean` | A rise is bad |
| `label` | `string` | Screen-reader text after the number ("vs last month") |
| `className` | `string` | Merged |

```tsx
<TrendChip value={12.4} format={(n) => `${n}%`} label="vs last month" />
```
