# DateRangePicker

`import { DateRangePicker, monthGrid } from '@avalancheteam1/ui/date-range-picker'`

Trigger plus popover with a month grid and two typed date fields (native `<input type="date">`, from and to, kept in sync with the grid and respecting `min`/`max`). Arrow keys move by day and week, Home/End to the start/end of the week, PageUp/PageDown by month; today carries `aria-current="date"` and is underlined. The week starts on the first weekday of an explicit locale (`locale` prop or LabelsProvider; `weekStartsOn` overrides), else Monday. Values are local calendar dates (see Rules). Standalone the trigger is a secondary button; inside a `Field` it takes the field look with a calendar icon, the Field id (the label focuses it) and the Field describedby/invalid/disabled wiring. [DatePicker](date-picker.md) is the single-date version.

| Prop | Type | Notes |
| --- | --- | --- |
| `value`, `defaultValue`, `onValueChange` | `{ from?: Date; to?: Date }` | |
| `weekStartsOn` | `0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6` | 0 = Sunday. Default: the first weekday of an explicit locale (`locale` prop or LabelsProvider), else Monday |
| `presets` | `{ id?: string; label: string; value: DateRange \| (() => DateRange) }[]` | A function is evaluated when chosen and on every render while it is the active preset, on the client only (the server render shows `value`). `{}` is an open range ("All time") |
| `onOpenChange` | `(open: boolean) => void` | The popover opened or closed, e.g. to apply the range once the user is done |
| `preset`, `defaultPreset`, `onPresetChange` | `string \| null` | Id of the active preset. Choosing a preset with an id reports it (and the range through `onValueChange`); a manual change, Clear or a preset without id reports `null`. An unknown id is ignored (warning in development) |
| `defaultMonth` | `Date` | Month shown first |
| `locale` | `string` | BCP 47 tag; default the LabelsProvider locale, then `en-US` |
| `name` | `string` | Form field name (or the surrounding Field's); submits two `YYYY-MM-DD` entries (from, then to) via hidden inputs; an open end submits `''`, nothing while both are empty |
| `min`, `max` | `Date` | Selectable bounds; days outside are disabled and keyboard focus stops at the bound |
| `aria-label` | `string` | Names the trigger (optional inside a Field) |
| `labels` | `Partial<{ placeholder, previousMonth, nextMonth, clear, from, to, preset }>` | `preset: (name, dates) => string` is the spoken trigger text while a preset is active |
| `disabled` | `boolean` | |

`useRangePresets(kinds?, labels?)` returns ready-made `presets`: `thisMonth`, `lastMonth`, `thisQuarter`, `lastQuarter`, `thisYear`, `lastYear` (ids you can keep in the URL; pass `kinds` to pick or reorder; `RangePresetKind` is the type). Ranges run from the first to the last calendar day. Labels come from the `dateRangePresets` namespace.

```tsx
<DateRangePicker aria-label="Reporting period" value={range} onValueChange={setRange} />
```

## Named presets

Give presets an `id` to keep a relative range such as "last 30 days" (for example in the URL) instead of fixed dates. While `preset` matches a preset, **the preset wins over `value`**: the picker evaluates it and shows and uses that range, so the app can pass only the id. The trigger shows the preset's label; screen readers get the label plus the dates (`labels.preset`). Any manual change in the popover drops the preset (`onPresetChange(null)`) and `value` applies again. `onValueChange` is called before `onPresetChange`, so an app can store the dates in the first and replace them with the id in the second. Either end of a range may be open: `{}` is all time, `{ from }` has no end. A day click after an open-ended preset starts a new range; only a first click in the grid waits for the second.

```tsx
const [params, setParams] = useSearchParams()
<DateRangePicker
  aria-label="Period"
  presets={[
    { id: 'last_30', label: 'Last 30 days', value: () => ({ from: addDays(today(), -29), to: today() }) },
    { id: 'all', label: 'All time', value: {} },
  ]}
  preset={params.get('range')}
  onPresetChange={(id) => id && setParams({ range: id })}
  onValueChange={saveDates} // a manual range: store its YYYY-MM-DD dates and drop `range`
/>
```
