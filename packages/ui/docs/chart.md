# LineChart

`import { BarChart, LineChart } from '@avalancheteam1/ui/chart'`

Responsive recharts charts in theme colours (CSS variables, so light and dark follow the theme) with a themed tooltip. Needs the optional `recharts` peer dependency. The chart is `role="img"` with your `aria-label`, and a visually hidden data table carries the values for screen readers. `LineChart` draws an area chart when `gradient` is set; `BarChart` groups series or stacks them.

| Prop | Type | Notes |
| --- | --- | --- |
| `data` | `T[]` | Rows. |
| `xKey` | `string` | Key of the x value in each row. |
| `series` | `{ key, label, tone? }[]` | `tone`: `accent`, `info`, `success`, `warning`, `danger` or `cat-1` to `cat-8`. Without it, series take `accent`, then `cat-1` to `cat-8` in order (nine colours before one repeats). The categorical palette was redrawn so no colour reads as a status tone: series from the second on that have no explicit `tone` now get different colours than before. |
| `aria-label` | `string` | Required. |
| `height` | `number` | Default 240. |
| `formatValue` | `(n: number) => string` | Axis, tooltip and table values. |
| `formatX` | `(x) => string` | X axis, tooltip label and table rows. |
| `gradient` | `boolean` | LineChart only: fill under the line. |
| `stacked` | `boolean` | BarChart only. |

`LineChart` and `BarChart` take `legend` (the series names under the chart). `LineChart` also takes `connectNulls` (draw across a missing value) and `referenceLines` (`{ value, label?, tone? }`: a dashed guide such as a target). Past nine series the colours repeat, and each repeat gets a dash pattern so lines stay apart without colour. `DonutChart` (`DonutSlice`: `key`, `label`, `value`, `tone?`) takes `data`, `height`, `formatValue`, `center` (content in the hole, e.g. the total), `legend` (default true), `aria-label` (required) and `className`. Slices with a value of 0 or less are dropped; a hidden table lists every slice with its share.

```tsx
<LineChart
  aria-label="Monthly revenue"
  data={[{ month: 'Jan', revenue: 12 }, { month: 'Feb', revenue: 18 }]}
  xKey="month"
  series={[{ key: 'revenue', label: 'Revenue' }]}
  formatValue={(n) => `$${n}k`}
  gradient
/>
```
