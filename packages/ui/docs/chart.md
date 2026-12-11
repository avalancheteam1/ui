# LineChart

`import { BarChart, LineChart } from '@avalancheteam1/ui/chart'`

Responsive recharts charts in theme colours (CSS variables, so light and dark follow the theme) with a themed tooltip. Needs the optional `recharts` peer dependency. The chart is `role="img"` with your `aria-label`, and a visually hidden data table carries the values for screen readers. `LineChart` draws an area chart when `gradient` is set; `BarChart` groups series or stacks them.

| Prop | Type | Notes |
| --- | --- | --- |
| `data` | `T[]` | Rows. |
| `xKey` | `string` | Key of the x value in each row. |
| `series` | `{ key, label, tone? }[]` | `tone`: `accent`, `info`, `success`, `warning`, `danger`; defaults to that cycle. |
| `aria-label` | `string` | Required. |
| `height` | `number` | Default 240. |
| `formatValue` | `(n: number) => string` | Axis, tooltip and table values. |
| `formatX` | `(x) => string` | X axis, tooltip label and table rows. |
| `gradient` | `boolean` | LineChart only: fill under the line. |
| `stacked` | `boolean` | BarChart only. |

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
