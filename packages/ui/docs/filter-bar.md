# FilterBar

`import { FilterBar } from '@avalancheteam1/ui/filter-bar'`

The filter row of a list or board. From `sm` up everything sits in one wrapping row. On a phone only `search`, a "Filters (n)" button and `end` show; the button opens the filters below.

| Prop | Type | Notes |
| --- | --- | --- |
| `children` | `ReactNode` | The filters: Select, MultiSelectFilter, ToggleChip, DateRangePicker. Sized to their content from `sm` up, full width on a phone |
| `search` | `ReactNode` | Always visible, at the start |
| `end` | `ReactNode` | Always visible, at the end |
| `activeCount` | `number` | How many filters are set, shown on the button |
| `open`, `defaultOpen`, `onOpenChange` | `boolean`, `(open) => void` | Phone only. Default: open when `activeCount` is above 0, so an opened link shows what narrows the list |
| `labels` | `{ filters }` | `(activeCount) => string` |

```tsx
<FilterBar search={<SearchInput value={q} onValueChange={setQ} />} activeCount={status ? 1 : 0}>
  <Select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)} options={statuses} />
</FilterBar>
```
