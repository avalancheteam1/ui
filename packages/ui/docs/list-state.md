# ListState

`import { ListState } from '@avalancheteam1/ui/list-state'`

Picks loading, error, empty or content for a list. `loading`, `error` (truthy; string or node becomes the message), `onRetry`, `empty`, `emptyState` (replaces the default EmptyState; `null` renders nothing, only `undefined` keeps the default), `emptyTitle` (title of the default EmptyState), `filtered` (the list is empty because of active filters: the default empty state says "No results match these filters"), `onClearFilters` (with `filtered`, adds a "Clear filters" link button that calls it; a custom `emptyState` still wins, `emptyTitle` still overrides the title; the button unmounts when the list fills, so move focus in `onClearFilters`, e.g. to the filter bar), `loadingLabel`, `frame` (bordered card around the content, dashed around the empty state; `"empty"` frames only the empty state, for a list that has its own frame such as `DataTable`), `children` (the content).

`loadingState` replaces the spinner (a skeleton of the list); `keepContent` keeps `children` on screen, dimmed and `aria-busy`, while `loading` is true, for a refetch of a list that is already shown. The first load, with nothing to keep (`empty`), still shows the loading state.

```tsx
<ListState loading={isLoading} error={error} onRetry={refetch} empty={items.length === 0}>{list}</ListState>
```

```tsx
<ListState empty={rows.length === 0} filtered={hasFilters} onClearFilters={resetFilters}>{list}</ListState>
```


`SelectionBar` (same entry) is the "N selected" bar with bulk actions and Clear. It renders nothing at 0 and by default sits centred below the list, sticking to the viewport bottom while the list runs past it (`floating={false}` for plain inline). Offset it with `className`, e.g. `bottom-20 sm:bottom-6` above a mobile bottom nav. DataTable uses it for `selectionActions`. `labels` (`{ selected: (count) => ReactNode, clear: string }`) overrides its strings.

```tsx
<SelectionBar count={selected.length} onClear={clear}>
  <Button size="sm" onClick={approve}>Approve</Button>
</SelectionBar>
```

`labels` overrides the strings of this component per instance (keys `emptyTitle`, `filteredEmptyTitle`, `clearFilters`, `loading`, `selected`, `clear`; precedence: defaults, `LabelsProvider`, `labels`). Deprecated flat aliases: `loadingLabel` (use `labels.loading`).
