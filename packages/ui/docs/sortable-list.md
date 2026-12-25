# SortableList

`import { SortableList } from '@avalancheteam1/ui/sortable-list'`

Reorderable list (`<ol>`). Three ways to move an item, so every input works (WCAG 2.1.1 and 2.5.7):

- **Pointer**: drag by the grip handle at the start of the row, with mouse, pen or finger. Only the handle starts a drag, so inputs and text inside an item stay selectable.
- **Buttons**: move up / move down on every row (visible on hover and focus, always on touch and small screens). Focus stays on the button, or falls back to the row at the end of the list.
- **Keyboard**: focus a row, Space picks it up, ArrowUp / ArrowDown / Home / End move it, Space drops, Escape (or leaving the row) cancels.

While an item is held the list shows where it would land; `onValueChange` runs once, on the drop. Every step is announced in a live region. Use `itemLabel` for the plain-text name that announcements and button names use.

| Prop | Type | Notes |
| --- | --- | --- |
| `value` | `T[]` (`T extends { id: string }`) | Controlled order. |
| `defaultValue` | `T[]` | Initial order when uncontrolled. |
| `onValueChange` | `(items: T[]) => void` | The new order after a move, e.g. to send the ids to a reorder endpoint. |
| `renderItem` | `(item, index) => ReactNode` | Row content; the row brings the border, grip and move buttons. |
| `itemLabel` | `(item) => string` | Required. Plain-text name for announcements and "Move X up". |
| `moveButtons` | `boolean` | Default `true`. Turn off only when another single-pointer way to move exists. |
| `labels` | `LabelsOf<'sortableList'>` | `hint`, `roleDescription`, `pickedUp`, `moved`, `dropped`, `cancelled`, `position`, `moveUp`, `moveDown`, `empty`. |

Other props (`aria-label`, `id`, ...) go to the `<ol>`. Name the list with `aria-label` when the page has no heading right above it.

```tsx
<SortableList
  aria-label="Speakers"
  value={speakers}
  onValueChange={(next) => {
    setSpeakers(next)
    void saveOrder(next.map((s) => s.id))
  }}
  itemLabel={(s) => s.name}
  renderItem={(s) => <span className="text-sm">{s.name}</span>}
/>
```
