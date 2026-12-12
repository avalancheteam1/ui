# TileGroup

`import { TileGroup } from '@avalancheteam1/ui/tile-group'`

Radio group as large selectable tiles. `options: { value, title, description?, icon?, disabled? }[]`, `value`, `defaultValue`, `onValueChange`, `aria-label` (optional inside a `<Field>`, which names the group), `name`, `disabled`, `error` (message below the group, linked via `aria-describedby`), `multiple` (the tiles become checkboxes: `value`, `defaultValue` and `onValueChange` then use `string[]`; Tab and Space instead of arrow keys), `variant` (`'default' | 'compact'`; compact tiles stack the icon over a one-line title, default 4 columns, override with `className`).

```tsx
<TileGroup multiple aria-label="Topics" options={topics} value={picked} onValueChange={setPicked} />
<TileGroup aria-label="Plan" options={[{ value: 'free', title: 'Free', description: 'For individuals' }]} defaultValue="free" />
```
