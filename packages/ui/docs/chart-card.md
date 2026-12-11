# ChartCard

`import { ChartCard } from '@avalancheteam1/ui/chart-card'`

A `Card` with an h3 title, optional description, right-aligned actions and a body, usually a `LineChart` or `BarChart` from `@avalancheteam1/ui/chart`. Accepts all `Card` props.

| Prop | Type | Notes |
| --- | --- | --- |
| `title` | `ReactNode` | Required. |
| `description` | `ReactNode` | Optional line under the title. |
| `actions` | `ReactNode` | Optional, e.g. a `SegmentedControl`. |

```tsx
<ChartCard title="Revenue" description="Last 6 months" actions={<Button size="sm">Export</Button>}>
  <p>Body</p>
</ChartCard>
```
