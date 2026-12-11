import { Button } from '@avalancheteam1/ui/button'
import { BarChart } from '@avalancheteam1/ui/chart'
import { ChartCard } from '@avalancheteam1/ui/chart-card'

export const meta = {
  group: 'Data',
  name: 'ChartCard',
  description: 'Card with title, description and actions around a chart.',
}

export function ChartCardExample() {
  return (
    <ChartCard className="w-full" title="Orders" description="Per quarter" actions={<Button size="sm" variant="secondary">Export</Button>}>
      <BarChart
        aria-label="Orders per quarter"
        data={[
          { q: 'Q1', orders: 120 },
          { q: 'Q2', orders: 180 },
          { q: 'Q3', orders: 150 },
          { q: 'Q4', orders: 210 },
        ]}
        xKey="q"
        series={[{ key: 'orders', label: 'Orders' }]}
      />
    </ChartCard>
  )
}
