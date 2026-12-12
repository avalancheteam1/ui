# AsyncSearchSelect

`import { AsyncSearchSelect } from '@avalancheteam1/ui/async-search-select'`

`SearchSelect` whose options come from a callback, for member, organisation or any server-side picker. It loads the first list when it mounts, then calls `loadOptions(query, signal)` after `searchDelay` ms without typing. While a search runs the popup shows "Searching…"; a failed request shows an error line. A response that arrives after a newer search is dropped (`signal` aborts the older request, so a `fetch` can pass it on). The selected option stays in the list while you search, so the trigger never goes blank.

| Prop | Type | Notes |
| --- | --- | --- |
| `loadOptions` | `(query: string, signal: AbortSignal) => Promise<ComboboxOption[]>` | Required. `query` is `''` for the first list |
| `selectedOption` | `ComboboxOption \| null` | The option of the current `value`, so its label shows before it has been loaded |
| `searchDelay` | `number` | Pause in ms before a search starts. Default 250 |
| `labels` | `{ error }` and the `SearchSelect` keys | `error` default "Could not load results. Try again." |
| other props | | As `SearchSelect`: `value` / `defaultValue` (`string \| null`), `onValueChange`, `placeholder`, `clearable`, `emptyText`, `renderOption`, `size`, `name`, `required`, `invalid`, `disabled`, `className`, `aria-label` (optional inside a Field) |

```tsx
<AsyncSearchSelect
  loadOptions={async (q, signal) => (await fetch(`/api/members?q=${encodeURIComponent(q)}`, { signal })).json()}
  value={memberId}
  onValueChange={setMemberId}
  selectedOption={current}
/>
```
