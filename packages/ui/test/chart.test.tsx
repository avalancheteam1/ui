import { render, screen, within } from '@testing-library/react'
import { beforeAll, describe, expect, it } from 'vitest'
import { BarChart, LineChart } from '../src/chart'
import { ChartCard } from '../src/chart-card'

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

const data = [
  { m: 'Jan', a: 1, b: 2 },
  { m: 'Feb', a: 3, b: 4 },
]
const series = [
  { key: 'a', label: 'Alpha' },
  { key: 'b', label: 'Beta' },
]

describe('charts', () => {
  it('labels the chart and exposes values in a table', () => {
    render(
      <ChartCard title="Totals" description="Two months">
        <LineChart aria-label="Totals chart" data={data} xKey="m" series={series} formatValue={(n) => `${n}$`} />
        <BarChart aria-label="Bars" data={data} xKey="m" series={series} stacked />
      </ChartCard>,
    )
    expect(screen.getByRole('heading', { name: 'Totals' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Totals chart' })).toBeInTheDocument()
    const table = screen.getByRole('table', { name: 'Totals chart' })
    expect(within(table).getByRole('columnheader', { name: 'Beta' })).toBeInTheDocument()
    expect(within(table).getByRole('cell', { name: '4$' })).toBeInTheDocument()
  })
})
