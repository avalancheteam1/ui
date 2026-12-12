# MonthPicker

`import { MonthPicker } from '@avalancheteam1/ui/month-picker'`

Year and month as one `YYYY-MM` value: a month list in the viewer's language and a year field. The value changes only when both are valid; emptying the year clears it. Field-aware; with a `name` the value submits with the form.

| Prop | Type | Notes |
| --- | --- | --- |
| `value` / `defaultValue` | `string` | `YYYY-MM` or `''` |
| `onValueChange` | `(value: string) => void` | |
| `minYear` / `maxYear` | `number` | 1900 and 2100 by default |
| `disabled` | `boolean` | |
| `invalid` | `boolean` | |
| `name` | `string` | Submitted name (or from `Field`) |
| `aria-label` | `string` | Names the group; not needed inside a `Field` |
| `labels` | `{ month, year }` | `monthPicker` namespace |
| `className` | `string` | Merged |

```tsx
<MonthPicker aria-label="Billing month" value={month} onValueChange={setMonth} />
```
