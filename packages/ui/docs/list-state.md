# ListState

`import { ListState } from '@avalancheteam1/ui/list-state'`

Picks loading, error, empty or content for a list. `loading`, `error` (truthy; string or node becomes the message), `onRetry`, `empty`, `emptyState` (replaces the default EmptyState), `emptyTitle` (title of the default EmptyState), `loadingLabel`, `frame` (bordered card around the content, dashed around the empty state), `children` (the content).

```tsx
<ListState loading={isLoading} error={error} onRetry={refetch} empty={items.length === 0}>{list}</ListState>
```


`SelectionBar` (same entry) is the "N selected" bar with bulk actions and Clear. It renders nothing at 0 and by default sits centred below the list, sticking to the viewport bottom while the list runs past it (`floating={false}` for plain inline). Offset it with `className`, e.g. `bottom-20 sm:bottom-6` above a mobile bottom nav. DataTable uses it for `selectionActions`. `labels` (`{ selected: (count) => ReactNode, clear: string }`) overrides its strings.

```tsx
<SelectionBar count={selected.length} onClear={clear}>
  <Button size="sm" onClick={approve}>Approve</Button>
</SelectionBar>
```

`labels` overrides the strings of this component per instance (keys `emptyTitle`, `loading`, `selected`, `clear`; precedence: defaults, `LabelsProvider`, `labels`). Deprecated flat aliases: `loadingLabel` (use `labels.loading`).
