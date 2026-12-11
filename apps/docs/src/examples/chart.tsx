import { BarChart, LineChart } from '@avalancheteam1/ui/chart'

export const meta = {
  group: 'Data',
  name: 'LineChart',
  description: 'Line, area and bar charts in theme colours with a themed tooltip and a screen-reader data table.',
}

const data = [
  { month: 'Jan', revenue: 12, costs: 8 },
  { month: 'Feb', revenue: 18, costs: 10 },
  { month: 'Mar', revenue: 15, costs: 11 },
  { month: 'Apr', revenue: 24, costs: 12 },
  { month: 'May', revenue: 28, costs: 14 },
]
const series = [
  { key: 'revenue', label: 'Revenue' },
  { key: 'costs', label: 'Costs', tone: 'info' as const },
]
const money = (n: number) => `$${n}k`

export function LineExample() {
  return <LineChart className="w-full" aria-label="Revenue and costs by month" data={data} xKey="month" series={series} formatValue={money} />
}

export function AreaExample() {
  return <LineChart className="w-full" aria-label="Revenue by month" data={data} xKey="month" series={series.slice(0, 1)} formatValue={money} gradient />
}

export function StackedBarExample() {
  return <BarChart className="w-full" aria-label="Revenue and costs by month" data={data} xKey="month" series={series} formatValue={money} stacked />
}
