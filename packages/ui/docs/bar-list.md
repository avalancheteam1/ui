# BarList

`import { BarList } from '@avalancheteam1/ui/bar-list'`

Ranked horizontal bars: label, formatted value and a proportional bar per row. An ordered list (`<ol>`); label and value are text, the bar is decorative (`aria-hidden`), grows from the inline start (right in RTL) and stays visible in forced colours. Sort `rows` yourself.

| Prop | Type | Notes |
| --- | --- | --- |
| `rows` | `{ key?, label, value, hint? }[]` | `key`: stable React key (default: index). `label`: text, or a node with an avatar or logo; long text wraps (let your own node wrap too, do not truncate it). `value`: a number. `hint`: secondary line under the bar. |
| `max` | `number` | Value of a full bar. Default: the largest value. |
| `formatValue` | `(n: number) => string` | Default `Intl.NumberFormat` with the `LabelsProvider` locale. |
| `unit` | `string` | Shown after each value, e.g. `votes`. Pass it translated. |
| `tone` | `'accent' \| 'neutral' \| 'info' \| 'success' \| 'warning' \| 'danger' \| 'cat-1'` ... `'cat-8'` | Bar colour, default `accent`. |
| `labels` | `{ empty?, noValue?, noValueText? }` | `empty` ("No data") without rows; `noValue` ("–", shown) and `noValueText` ("No value", read by screen readers) for a value that is not a finite number. |

Bad data does not crash: a `NaN` or missing value shows `noValue` and no bar, a negative value shows its number and no bar, `max` of 0 draws no bars.

A row can set its own `tone` (same values as the list's `tone`).

```tsx
<BarList
  unit="members"
  rows={[
    { key: 'tr', label: 'Türkiye', value: 1240 },
    { key: 'ng', label: 'Nigeria', value: 860, hint: '+12% this month' },
  ]}
/>
```
