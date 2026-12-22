# CheckboxList

`import { CheckboxList } from '@avalancheteam1/ui/checkbox-list'`

| Prop | Type | Notes |
| --- | --- | --- |
| `options` | `{ value: string; label: ReactNode; disabled?: boolean }[]` | |
| `value`, `defaultValue` | `string[]` | Selected values (controlled via `value`, else uncontrolled) |
| `onValueChange` | `(value: string[]) => void` | |
| `aria-label` | `string` | Group name; optional inside a `<Field>`, which names it |
| `disabled`, `invalid` | `boolean` | |
| `name` | `string` | Form field name (or from the surrounding `<Field name>`); one entry per checked value is submitted, also for options the search hides |
| `error` | `ReactNode` | Message below the group, linked via `aria-describedby`, marks the boxes invalid |
| `showCount` | `boolean` | "N selected" line below the list (`aria-live="polite"`, text from `labels.checkboxList.selected`) |
| `searchable` | `boolean \| 'auto'` | Default `'auto'`: search box with 8+ options; `true`/`false` force it. Filters by label (or value for non-string labels). |
| `searchable` (old) | `boolean` | Search box above the list that filters by label (or value for non-string labels) |
| `searchPlaceholder`, `emptyText` | `string`, `ReactNode` | Search box name (default `Search`) and no-match text (default `No options`). Deprecated: `searchPlaceholder` (use `labels.search`). |
| `maxHeight` | `number \| string` | Caps the list height and scrolls the rest |
| `labels` | `LabelsOf<'checkboxList'>` | Per-instance strings (keys `search`, `selected`). |

`emptyText` is shown whenever there are no options to list (and no search match), with or without a search box.

```tsx
<CheckboxList aria-label="Notifications" options={opts} value={value} onValueChange={setValue} />
```

`labels` overrides the strings of this component per instance (keys `search`, `selected`; precedence: defaults, `LabelsProvider`, `labels`). Deprecated flat aliases: `searchPlaceholder` (use `labels.search`).
