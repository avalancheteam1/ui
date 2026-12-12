# RankedList

`import { RankedList } from '@avalancheteam1/ui/ranked-list'`

Compact leaderboard: rank, label and value columns, the last value column emphasised by weight. Numbers are `tabular-nums`. Sort `items` yourself.

Structure: with `columns` it is a `<table>` (visible column headers, the name as row header, a visually hidden "Rank" header), so a screen reader announces "Points, 120" when moving across a row. Without `columns` the values have no names to announce, so it is a plain list (`<ol>` when `ranked`, else `<ul>`) that reads as one line per item.

| Prop | Type | Notes |
| --- | --- | --- |
| `items` | `T[]` | Rows in display order. |
| `rowKey` | `(item: T) => string` | Stable key. |
| `label` | `(item: T) => ReactNode` | Name; text or a node with an avatar. Long text wraps. |
| `values` | `(item: T) => ReactNode[]` | Value cells in column order; format numbers yourself. |
| `columns` | `string[]` | Headers of the value columns; switches to the table layout. |
| `ranked` | `boolean` | Default `true`: position before each row, formatted with `Intl` in the provider locale. |
| `labels` | `{ rankColumn?, nameColumn?, rank?, empty? }` | `rankColumn` ("Rank", hidden header), `nameColumn` ("Name"), `rank` (`(n: string) => string`, gets the formatted position, default "1."), `empty` ("No entries"). |
| `ref` | `Ref<HTMLElement>` | The table, list or empty paragraph. |

An item whose `rowKey`, `label` or `values` throws is left out (with a development warning); a non-array `values` gives an empty row.

`sublabel(item)` is a second line under the name (a chapter, a role) and `leading(item)` a mark before it (a `ColorDot`, a flag, an avatar); both work in the list and in the table. A change column is a `TrendChip` in `values`.

```tsx
<RankedList
  items={members}
  rowKey={(m) => m.id}
  label={(m) => m.name}
  values={(m) => [m.events, m.points]}
  columns={['Events', 'Points']}
/>
```
