# GroupedSelect

`import { GroupedSelect, type GroupedSelectOption } from '@avalancheteam1/ui/grouped-select'`

Searchable single select with grouped options, an optional description line per option and a clear action. A thin wrapper over `SearchSelect` (which already supports `group`); it takes all `SearchSelectProps` except `clearable` and `options`. The search also matches `keywords` and the group name.

| Prop | Type | Default |
| --- | --- | --- |
| `options` | `GroupedSelectOption[]` (`value`, `label`, `group`, `description?`, `keywords?`) | required |
| `clearable` | `boolean` | `true` |
| `value`, `onValueChange` | `string \| null`, `(value: string \| null) => void` | uncontrolled |
| `renderOption` | replaces the label and description layout | none |

```tsx
<GroupedSelect aria-label="Plan" options={options} value={plan} onValueChange={setPlan} />
```
