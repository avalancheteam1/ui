# CollapseToggle

`import { CollapseToggle, useCollapsedList } from '@avalancheteam1/ui/collapse-toggle'`

"Show N more" / "Show less" ghost Button for a truncated list. `expanded`, `hiddenCount`, `onToggle` (all required), `labels` (`more: (n) => string`, `less`), all Button props; sets `aria-expanded`, pass `aria-controls` with the list's id. `useCollapsedList(items, collapsedCount)` returns `{ visible, expanded, canToggle, hiddenCount, toggle }`; render the toggle only when `canToggle`.

```tsx
const list = useCollapsedList(chapters, 5)
{list.canToggle && <CollapseToggle expanded={list.expanded} hiddenCount={list.hiddenCount} onToggle={list.toggle} />}
```
