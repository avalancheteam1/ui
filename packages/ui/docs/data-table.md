# DataTable

`import { DataTable, type Column, type Sort } from '@avalancheteam1/ui/data-table'`

Sortable, searchable, paginated table with optional row selection, resizable columns, a row count and a columns menu (show, hide, reset) at the right end of the header row. Sort, search, page and selection each work controlled (`sort` + `onSortChange`) or uncontrolled (`defaultSort`). No router or data fetching.

| Prop | Type | Notes |
| --- | --- | --- |
| `columns` | `Column<T>[]` | `key`, `label`, `sortable`, `firstSortDir`, `sortValue`, `searchValue`, `render`, `className`, `hideable`, `defaultHidden`, `resizable` (default true) |
| `data` | `T[]` | |
| `rowKey` | `(item: T) => string` | Stable key; needed for `selectable` |
| `sort`, `defaultSort`, `onSortChange` | `Sort \| null`, `Sort` = `{ key, dir }` | |
| `search`, `defaultSearch`, `onSearchChange`, `searchable` | | Search box (default shown) |
| `page`, `defaultPage`, `onPageChange`, `pageSize` | | 1-based; without `pageSize` no pagination |
| `manual`, `totalRows` | | Server-side mode: you sort, filter and slice. An empty page past the last one calls `onPageChange` with the last page |
| `selectable`, `selected`, `defaultSelected`, `onSelectedChange`, `rowLabel` | | Row checkboxes; shift-click selects a range; keys missing from `data` drop out |
| `selectionActions`, `selectionBar` | `(selected, clear) => ReactNode`, `'floating' \| 'inline'` | Bulk actions in a SelectionBar while rows are selected; sits below the table and sticks to the viewport bottom while the table runs past it (default), so it never covers rows |
| `showCount` | `boolean` | Row count above the table, default true (`totalRows` in manual mode); word it with `labels.count`, e.g. `(n) => \`${n} members\`` |
| `collapseAfter` | `number` | First N rows plus a "Show N more" toggle, instead of pagination |
| `layoutKey` | `string` | Persist column widths and shown/hidden columns per viewer in localStorage; without it the layout lasts until unmount. `"auto"` keys it by page path plus a hash of the column keys (resolved after mount) |
| `rowClassName`, `headerClassName` | `(item) => string`, `string` | |
| `compact`, `fixed`, `stickyHeader` | `boolean` | Dense cells; `table-fixed` widths from column classes; sticky header inside your own scroll container |
| `onRowClick` | `(item: T) => void` | Click and Enter/Space on the row; a click that starts in a control inside a cell (button, link, input, menu item), in an element marked `data-no-row-click` or in a popup opened from a cell does not fire it |
| `rowHref`, `renderRowLink` | `(item) => string \| undefined`, `(item, { href, className, 'aria-label', 'data-row-link', children }) => ReactElement` | Rows as real links (Cmd/Ctrl-click, middle-click): the first visible cell gets an empty link element named after the row (first text cell) that covers the whole row, so links, buttons and copy buttons in any cell, the first included, are never nested inside it and stay clickable. `renderRowLink` plugs in a router `Link`; default `<a>`. Spread all props onto the link: `data-row-link` keeps it out of the cells' raised layer, so its overlay spans the row |
| `defaultPageSize`, `onPageSizeChange`, `pageSizeOptions` | | `pageSize` works controlled or not; `pageSizeOptions` adds a "Rows per page" select (back to page 1 on change) |
| `searchDelay` | `number` | `manual` mode: ms before `onSearchChange` fires while typing (default 300) |
| `empty`, `loading` | `ReactNode`, `boolean` | `empty` shows when there are no rows and no search is active |
| `noResults` | `ReactNode \| (query) => ReactNode` | Shown when a search matches nothing, instead of the built-in "No results for …" message (the "Clear search" button stays below it). Default: the built-in message |
| `labels`, `paginationLabels` | `Partial<...>` | English strings (from the `dataTable` namespace, incl. `count`, `noResults`, `range`, `resizeColumn`, `resetColumns`, `selectedCount`, `showMore`) |

`Column.hideBelow` (`'sm' | 'md' | 'lg' | 'xl'`) hides a column below that breakpoint, header and cells. Keep what it shows reachable on small screens, for example in `renderExpanded`.

```tsx
<DataTable columns={[{ key: 'name', label: 'Name', sortable: true }]} data={members} rowKey={(m) => m.id} pageSize={10} />
```

`toggleSelection(order, selected, key, anchor, range)` is exported for custom lists that want the same shift-click range behaviour.

Column resize handles are keyboard separators (focus, then ArrowLeft/ArrowRight, 16px steps). A search with no matches shows "No results for ..." with a Clear search button. With `pageSize` the count becomes a range (`1–20 of 143`). While `loading` with no rows, skeleton rows fill the table. Row checkboxes default to `Select <first text cell>`.

## Detail rows, selection highlight, column minimum

- `renderExpanded(item)` adds a detail row under each row and a chevron button column (`aria-expanded`, `aria-controls`; the name is "Expand <row label>", `labels.expandRow` / `collapseRow`). Return `null` for a row without details: it gets no button. `expandedRows` / `defaultExpandedRows` / `onExpandedRowsChange` (keys from `rowKey`) control it. The button does not trigger `onRowClick`.
- With `selectable`, selected rows are tinted (`bg-accent-soft`, an outline in forced-colors mode); the checked checkbox is the cue that does not depend on colour. Other highlights (an open drawer) go through `rowClassName`.
- `Column.minWidth` (px) keeps a text column from squeezing to "t…": the cell asks for that width, in a `fixed` table the column gets it, and the table never gets narrower than all minimums together (the scroll wrapper scrolls sideways).

## URL state

`useTableUrlState({ prefix? })` keeps sort, search and page in the query string (`?sort=name:asc&q=x&page=2`), router-free and SSR-safe; defaults are omitted.

```tsx
import { DataTable, useTableUrlState } from '@avalancheteam1/ui/data-table'

const url = useTableUrlState()
<DataTable columns={columns} data={rows} pageSize={10} {...url} />
```
