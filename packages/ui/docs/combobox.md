# Combobox

`import { Combobox, ComboboxPopup, useComboboxItems } from '@avalancheteam1/ui/combobox'`

Searchable select on Base UI Combobox, single or multi (`multiple`, chips). `ComboboxPopup` is the list popup and `useComboboxItems` the Root wiring (items, groups, search, create row) for building other pickers. When the search leaves exactly one option, it is highlighted, so Enter picks it; with several, ArrowDown first.

| Prop | Type | Notes |
| --- | --- | --- |
| `options` | `{ value: string; label: string; disabled?: boolean; keywords?: string[]; group?: string }[]` | Search matches label, `keywords` and `group`; options with a `group` are listed under its heading |
| `multiple` | `boolean` | `value` becomes `string[]` |
| `anchor` | `RefObject<HTMLElement \| null>` | Element the popup is positioned against (default: the input) |
| `header` | `ReactNode` | Content above the list inside the popup, e.g. the search input of SearchSelect |
| `value`, `defaultValue`, `onValueChange` | `string \| null` (single), `string[]` (multi) | |
| `placeholder`, `emptyText`, `renderOption` | | |
| `size` | `'sm' \| 'md' \| 'lg'` | |
| `name`, `id`, `required`, `disabled` | | `name` submits through a hidden input |
| `aria-label`, `aria-describedby`, `aria-invalid` | | Inside a Field its label is the name and `aria-label` is ignored |
| `invalid` | `boolean` | Alias for `aria-invalid` |
| `clearable` (single) | `boolean` | Default `true`. Only the clear button sets the value to `null`: emptying the text starts a new search, and the label comes back when the list closes without a pick |
| `clearOnSelect` (single) | `boolean` | Empties the field after a pick, for "add to the list" pickers: `onValueChange` reports the pick, `value` is not used |
| `leading` (single) | `(value: string) => ReactNode` | Content before the input text for the selected value (icon, flag); hidden while nothing is selected |
| `clearLabel`, `openLabel` (single), `removeLabel` (multi) | `string` | Deprecated: `clearLabel` (use `labels.clear`); `openLabel` (use `labels.open`); `removeLabel` (use `labels.remove`). |
| `defaultOptions` | `ComboboxOption[]` | Shortlist shown while the search is empty |
| `onSearchChange`, `searchDelay` | `(query) => void`, `number` | Search text (debounced by `searchDelay` ms, default 0), e.g. to load options from a server |
| `filter` | `boolean` | `false`: show `options` as given (server-filtered). Default `true` |
| `loading`, `loadingText` | `boolean`, `ReactNode` | The options still belong to an earlier search: Enter picks nothing and `loadingText` (default `Searching…`) replaces `emptyText`. The wait of `searchDelay` is covered. If you debounce yourself, set `loading` from the first keystroke: `loading={query !== debouncedQuery \|\| isLoading}` |
| `onCreate`, `createLabel` | `(text) => void`, `(text) => ReactNode` | Adds an `Add “text”` row when the text matches no label or keyword; you add the option and select it |
| `labels` | `LabelsOf<'combobox'>` | Per-instance strings (keys `empty`, `loading`, `create`, `remove`, `clear`, `open`). |

`ComboboxOption.data` carries your own record. `renderOption` (on Combobox, SearchSelect and the pickers built on them) receives the option as you passed it, so `option.data` is there to render from.

```tsx
<Combobox aria-label="Chapter" options={chapters} value={value} onValueChange={setValue} />
<Combobox aria-label="Member" options={results} filter={false} onSearchChange={setQuery} searchDelay={250} loading={isLoading} />
```

`labels` overrides the strings of this component per instance (keys `empty`, `loading`, `create`, `remove`, `clear`, `open`; precedence: defaults, `LabelsProvider`, `labels`). Deprecated flat aliases: `clearLabel` (use `labels.clear`), `openLabel` (use `labels.open`), `removeLabel` (use `labels.remove`).
