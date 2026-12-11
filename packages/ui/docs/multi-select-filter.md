# MultiSelectFilter

`import { MultiSelectFilter } from '@avalancheteam1/ui/multi-select-filter'`

Filter pill for a toolbar: shows `label` (and `label (2)` while two are selected, accent border while active) and opens a popover with a checkbox list.

| Prop | Type | Notes |
| --- | --- | --- |
| `label` | `string` | Trigger text and the list's accessible name |
| `options` | `{ value, label: string, disabled?, keywords?, group?, icon?: ReactNode }[]` | Options with a `group` are listed under its heading; `icon` leads the row (e.g. an Avatar) |
| `value`, `defaultValue`, `onValueChange` | `string[]`, `(value: string[]) => void` | |
| `searchable` | `boolean` | Search box above the list (matches label and keywords) |
| `presets` | `{ label: string; value: string[] }[]` | Rows that replace the whole selection and close, e.g. "My chapters"; a matching preset's label becomes the trigger text |
| `display` | `ReactNode` | Overrides the trigger text |
| `size` | `'sm' \| 'md'` | Default `sm` (`md` inside a Field) |
| `disabled` | `boolean` | |
| `name` | `string` | Form field name (or from the surrounding `<Field name>`); one entry per selected value is submitted |
| `labels` | `{ search?, empty?, clear? }` | Defaults `Search…`, `No options`, `Clear` |

A Clear footer appears while anything is selected; it empties the selection and closes.

```tsx
<MultiSelectFilter label="Status" options={statuses} value={status} onValueChange={setStatus} />
<MultiSelectFilter label="Chapters" options={chapters} searchable presets={[{ label: 'My chapters', value: mine }]} value={ids} onValueChange={setIds} />
```
