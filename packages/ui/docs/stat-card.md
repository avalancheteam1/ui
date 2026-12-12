# StatCard

`import { StatCard } from '@avalancheteam1/ui/stat-card'`

Dashboard metric on a Card. `label` and `value` (required; numbers get `toLocaleString()`, strings such as `"$5K"` are shown as they are, `null` shows `labels.empty`), `valueSuffix` (muted, e.g. `"/ 40%"`), `icon` (decorative, in a tinted tile), `tone` (`'accent' | 'neutral' | 'info' | 'success' | 'warning' | 'danger'`, default `accent`; colours the icon tile and sparkline), `trend` (percent; up is success, down danger), `helperText` (footer text when there is no trend), `sparklineData`, `chart` (custom mini chart, replaces the sparkline), `loading` (skeletons), `render` (makes the whole card a link: `render={<Link to="/members" />}`), `labels` (`up`, `down` for screen readers, `period` after the trend, default "from last month", `empty`, default "—"), `className`.

`tone` also takes `cat-1` to `cat-8`; `valueTone` colours the value itself, e.g. `danger` for a negative figure.

```tsx
<StatCard label="Members" value={1284} icon={<Users />} trend={12} sparklineData={weekly} render={<Link to="/members" />} />
```
