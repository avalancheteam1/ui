# DatePicker

`import { DatePicker } from '@avalancheteam1/ui/date-picker'`

Single date: a trigger plus a popover with the same calendar as [DateRangePicker](date-range-picker.md) (week start, Home/End, today marker, `min`/`max`) and one typed native `<input type="date">`. The value is a `Date` at local midnight (see Rules), `null` for no date. Inside a `Field` the trigger takes the field look and the Field wiring.

| Prop | Type | Notes |
| --- | --- | --- |
| `value`, `defaultValue`, `onValueChange` | `Date \| null` | |
| `defaultMonth` | `Date` | Month shown first |
| `locale` | `string` | BCP 47 tag; default the LabelsProvider locale, then `en-US` |
| `name` | `string` | Form field name (or the surrounding Field's); submits the value as local `YYYY-MM-DD` via a hidden input |
| `weekStartsOn` | `0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6` | 0 = Sunday. Default: the first weekday of an explicit locale (`locale` prop or LabelsProvider), else Monday |
| `min`, `max` | `Date` | Selectable bounds |
| `aria-label` | `string` | Names the trigger (optional inside a Field) |
| `labels` | `Partial<{ placeholder, previousMonth, nextMonth, clear, date }>` | |
| `disabled` | `boolean` | |
| `invalid` | `boolean` | Sets `aria-invalid` on the trigger: danger border, dashed in forced colors. A Field `error` sets it too |

```tsx
<Field label="Due date"><DatePicker value={due} onValueChange={setDue} /></Field>
```
