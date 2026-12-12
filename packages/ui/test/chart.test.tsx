import { render, screen, within } from '@testing-library/react'
import { cloneElement, type ReactElement } from 'react'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { BarChart, LineChart } from '../src/chart'
import { ChartCard } from '../src/chart-card'

// jsdom has no layout, so ResponsiveContainer measures 0 and draws nothing; give the chart a fixed size.
vi.mock('recharts', async (importOriginal) => ({
  ...(await importOriginal<typeof import('recharts')>()),
  ResponsiveContainer: ({ children }: { children: ReactElement<{ width?: number; height?: number }> }) => cloneElement(children, { width: 400, height: 200 }),
}))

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

describe('chart colours', () => {
  const many = Array.from({ length: 10 }, (_, i) => ({ key: `s${i}`, label: `S${i}` }))
  const rows = [{ m: 'Jan', ...Object.fromEntries(many.map((s) => [s.key, 1])) }]
  const stops = (c: HTMLElement) => [...c.querySelectorAll('linearGradient stop:first-child')].map((s) => s.getAttribute('stop-color'))

  it('gives the first nine automatic series nine different colours: accent, then cat-1..8', () => {
    const { container } = render(<LineChart aria-label="Many" data={rows} xKey="m" series={many} gradient />)
    const colours = stops(container)
    expect(colours.slice(0, 9)).toEqual(['accent', ...Array.from({ length: 8 }, (_, i) => `cat-${i + 1}`)].map((t) => `var(--t1-${t})`))
    expect(colours[9]).toBe('var(--t1-accent)')
  })

  it('keeps an explicit tone, including a categorical one', () => {
    const { container } = render(
      <LineChart aria-label="Two" data={rows} xKey="m" series={[{ key: 's0', label: 'A', tone: 'danger' }, { key: 's1', label: 'B', tone: 'cat-4' }]} gradient />,
    )
    expect(stops(container)).toEqual(['var(--t1-danger)', 'var(--t1-cat-4)'])
  })
})
