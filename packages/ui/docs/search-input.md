# SearchInput

`import { SearchInput } from '@avalancheteam1/ui/search-input'`

Input with search icon and clear button. Props of Input (without `type`) plus `value`, `defaultValue`, `onValueChange(value)` (called with `''` on clear), `onSearch(value)` (debounced: `searchDelay` ms after typing stops, default 300, and at once on Enter and clear; use it to query or update the URL), `loading` (spinner), `clearLabel`, `loadingLabel`, `noun` (placeholder `Search {noun}…`, accessible name `Search {noun}`; without it the placeholder is `Search…` and the name `Search`).

```tsx
<SearchInput aria-label="Search members" onValueChange={setQuery} />
<SearchInput aria-label="Search projects" defaultValue={q} onSearch={(q) => navigate(`?q=${encodeURIComponent(q)}`)} />
```

`labels` overrides the strings of this component per instance (keys `search`, `name`, `noun`, `nounName`, `clear`, `loading`; precedence: defaults, `LabelsProvider`, `labels`). Deprecated flat aliases: `clearLabel` (use `labels.clear`), `loadingLabel` (use `labels.loading`).
