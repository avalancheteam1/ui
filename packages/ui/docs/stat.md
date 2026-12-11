# StatGrid

`import { Stat, StatGrid } from '@avalancheteam1/ui/stat'`

Key figures in columns divided by hairlines (stacked on mobile). `StatGrid`: `columns` (`2 | 3 | 4`, default 3) and all `<dl>` attributes. `Stat`: `value`, `label` (both required); a string value ending in `+` draws the plus in Ava Red. For a metric on a card with trend and sparkline use `StatCard`.

```tsx
<StatGrid>
  <Stat value="600+" label="Members worldwide" />
  <Stat value="42" label="Countries" />
  <Stat value="18" label="University collaborations" />
</StatGrid>
```
