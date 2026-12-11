# DateRangePicker

`import { DateRangePicker, monthGrid } from '@avalancheteam1/ui/date-range-picker'`

Trigger plus popover with a month grid and two typed date fields (native `<input type="date">`, from and to, kept in sync with the grid and respecting `min`/`max`). Arrow keys move by day and week, Home/End to the start/end of the week, PageUp/PageDown by month; today carries `aria-current="date"` and is underlined. The week starts on the first weekday of an explicit locale (`locale` prop or LabelsProvider; `weekStartsOn` overrides), else Monday. Values are local calendar dates (see Rules). Standalone the trigger is a secondary button; inside a `Field` it takes the field look with a calendar icon, the Field id (the label focuses it) and the Field describedby/invalid/disabled wiring. [DatePicker](date-picker.md) is the single-date version.

| Prop | Type | Notes |
| --- | --- | --- |
| `value`, `defaultValue`, `onValueChange` | `{ from?: Date; to?: Date }` | `onChange` still works but is deprecated |
| `weekStartsOn` | `0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6` | 0 = Sunday. Default: the first weekday of an explicit locale (`locale` prop or LabelsProvider), else Monday |
| `presets` | `{ label: string; value: DateRange \| (() => DateRange) }[]` | |
| `defaultMonth` | `Date` | Month shown first |
| `locale` | `string` | BCP 47 tag; default the LabelsProvider locale, then `en-US` |
| `name` | `string` | Form field name (or the surrounding Field's); submits two `YYYY-MM-DD` entries (from, then to) via hidden inputs, none while empty |
| `min`, `max` | `Date` | Selectable bounds; days outside are disabled and keyboard focus stops at the bound |
| `aria-label` | `string` | Names the trigger (optional inside a Field) |
| `labels` | `Partial<{ placeholder, previousMonth, nextMonth, clear, from, to }>` | |
| `disabled` | `boolean` | |

```tsx
<DateRangePicker aria-label="Reporting period" value={range} onValueChange={setRange} />
```
