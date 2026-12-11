# Sparkline

`import { Sparkline, sparklinePaths } from '@avalancheteam1/ui/sparkline'`

Dependency-free SVG trend line drawn in `currentColor` (default the accent text colour; set it with `className="text-tone-success"`). `data` (required), `width` (default 120), `height` (default 36), `fillOpacity` (area under the line, default 0.15, `0` for none), all `<svg>` attributes. Decorative (`aria-hidden`) unless you pass `aria-label`, then it is `role="img"`. Values scale from 0 (or the lowest negative value) to the highest. `sparklinePaths(data, width, height)` returns the `line` and `area` path data for custom charts.

```tsx
<Sparkline data={[3, 5, 4, 8]} className="text-tone-success" aria-label="Signups, rising" />
```
