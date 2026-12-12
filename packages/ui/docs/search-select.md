# SearchSelect

`import { SearchSelect } from '@avalancheteam1/ui/search-select'`

Select button that opens a popup with its own search box (use for long lists). Single value. Props of Combobox (single: `options` with `keywords`/`group`, `defaultOptions`, `onSearchChange`, `filter`, `loading`, `onCreate`, …) plus `searchPlaceholder`, `searchLabel`, and `clearable` (default `false`: a clear button beside the trigger) with `clearLabel`. `invalid` is an alias for `aria-invalid`. `className` always styles the outermost element (a wrapper around the trigger).

`value` / `defaultValue` (`string | null`, default `null`): controlled or initial selection.

`ComboboxOption.data` carries your own record; `renderOption` gets the option back with it.

```tsx
<SearchSelect aria-label="Timezone" options={zones} value={zone} onValueChange={setZone} />
```

`labels` overrides the strings of this component per instance (keys `search`, `searchPlaceholder`, `clear`; precedence: defaults, `LabelsProvider`, `labels`). Deprecated flat aliases: `searchPlaceholder` (use `labels.searchPlaceholder`), `searchLabel` (use `labels.search`), `clearLabel` (use `labels.clear`).
