# KanbanBoard

`import { KanbanBoard } from '@avalancheteam1/ui/kanban-board'`

Columns of draggable cards. Drag and drop with the mouse, or with the keyboard: focus a card, Space picks it up, arrow keys move it between columns and positions, Space drops, Escape cancels. Every step is announced in an `aria-live` region. The board is controlled: reorder `items` in `onMove`. Columns scroll horizontally on narrow screens; each header shows its count. Card content is yours via `renderCard`.

| Prop | Type | Notes |
| --- | --- | --- |
| `columns` | `{ id, title, label?, tone?, color?, meta?, action? }[]` | `label` is the plain-text name for announcements. `color` (any CSS colour from your data) colours the header dot instead of `tone`. `meta` renders under the title (totals), `action` at the header end (e.g. an add button). |
| `items` | `{ id, columnId }[]` | In display order. |
| `renderCard` | `(item) => ReactNode` | |
| `onMove` | `(itemId, toColumnId, toIndex) => void` | `toIndex` counts within the target column without the moved item. |
| `moveMenu` | `boolean` | Default `true`. Each card gets a "Move to…" menu (always visible on touch and small screens, on hover or focus on desktop) that moves it to the end of another column. |
| `moveTargets` | `{ id, title, label? }[]` | More destinations for the "Move to…" menu that are not on the board (closed stages, hidden columns). `onMove` gets their `id`; `toIndex` counts the `items` that already have that `columnId`. |
| `labels` | `Partial<KanbanLabels>` | Hint, announcements, empty text and `moveTo` (menu button name). |

```tsx
<KanbanBoard
  columns={[{ id: 'todo', title: 'To do' }, { id: 'done', title: 'Done', tone: 'success' }]}
  items={items}
  renderCard={(i) => <Card className="p-3">{i.title}</Card>}
  onMove={(id, col, index) => setItems((prev) => move(prev, id, col, index))}
/>
```
