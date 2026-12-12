# SegmentedControl

`import { SegmentedControl } from '@avalancheteam1/ui/segmented-control'`

| Prop | Type | Notes |
| --- | --- | --- |
| `options` | `{ value: string; label?: ReactNode; icon?: ReactNode; 'aria-label'?: string; disabled?: boolean }[]` | `icon` is a leading icon; an icon-only option (no `label`) requires `aria-label` |
| `value`, `defaultValue`, `onValueChange` | `string`, `(value: string) => void` | |
| `aria-label` | `string` | Group name; optional inside a `<Field>`, which names it |
| `size` | `'sm' \| 'md'` | |
| `disabled` | `boolean` | |
| `name` | `string` | Form field name (or from the surrounding `<Field name>`); the selected value is submitted |

`SegmentedControl` is generic over the value type: `<SegmentedControl<'list' | 'grid'> ... onValueChange={(v) => ...} />` types `value`, `defaultValue`, `onValueChange` and every option's `value` (`SegmentedOption<T>`).

```tsx
<SegmentedControl aria-label="View" options={[{ value: 'list', label: 'List' }, { value: 'map', label: 'Map' }]} defaultValue="list" />
```
