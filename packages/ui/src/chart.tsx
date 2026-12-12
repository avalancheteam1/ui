'use client'

import { useId } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart as RBarChart,
  CartesianGrid,
  Line,
  LineChart as RLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { cn } from './utils'

export type ChartTone = 'accent' | 'info' | 'success' | 'warning' | 'danger' | `cat-${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8}`
// Brand red first, then the categorical palette: nine distinct colours before the cycle repeats.
// The status tones are left out of the automatic order so a series never reads as success or danger by accident.
const order: ChartTone[] = ['accent', 'cat-1', 'cat-2', 'cat-3', 'cat-4', 'cat-5', 'cat-6', 'cat-7', 'cat-8']

export interface ChartSeries {
  key: string
  label: string
  /** Defaults to a fixed cycle: accent, then cat-1 to cat-8. Set it to give a series a meaning (danger for errors). */
  tone?: ChartTone
}

export interface ChartProps<T extends object = Record<string, string | number>> {
  data: readonly T[]
  /** Key of the x axis value in each data row. */
  xKey: keyof T & string
  series: readonly ChartSeries[]
  /** Default 240. */
  height?: number
  formatValue?: (value: number) => string
  formatX?: (x: string | number) => string
  /** Required: describes the chart for screen readers. A visually hidden data table is rendered next to it. */
  'aria-label': string
  className?: string
}

const colour = (s: ChartSeries, i: number) => `var(--t1-${s.tone ?? order[i % order.length]})`
const axis = { stroke: 'var(--t1-border)', tick: { fill: 'var(--t1-fg-muted)', fontSize: 12 }, tickLine: false } as const
const tooltip = {
  contentStyle: { background: 'var(--t1-surface)', border: '1px solid var(--t1-border)', borderRadius: 8, color: 'var(--t1-fg)' },
  labelStyle: { color: 'var(--t1-fg-strong)' },
  cursor: { stroke: 'var(--t1-border)', fill: 'var(--t1-border)', fillOpacity: 0.3 },
} as const

function Frame<T extends object>({ data, xKey, series, height = 240, formatValue, formatX, className, children, ...rest }: ChartProps<T> & { children: React.ReactElement }) {
  const fx = formatX ?? String
  const fv = formatValue ?? String
  return (
    <div className={cn('min-w-0', className)}>
      <div role="img" aria-label={rest['aria-label']} style={{ height }}>
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height }}>
          {children}
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>{rest['aria-label']}</caption>
        <thead>
          <tr>
            <th scope="col">{xKey}</th>
            {series.map((s) => (
              <th key={s.key} scope="col">
                {s.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i}>
              <th scope="row">{fx(row[xKey] as string | number)}</th>
              {series.map((s) => (
                <td key={s.key}>{fv(Number((row as Record<string, unknown>)[s.key]))}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Axes({ formatValue, formatX, xKey }: Pick<ChartProps, 'formatValue' | 'formatX' | 'xKey'>) {
  return (
    <>
      <CartesianGrid stroke="var(--t1-border)" vertical={false} />
      <XAxis dataKey={xKey} {...axis} tickFormatter={formatX} />
      <YAxis {...axis} axisLine={false} width={44} tickFormatter={formatValue} />
    </>
  )
}

export interface LineChartProps<T extends object = Record<string, string | number>> extends ChartProps<T> {
  /** Fill the area under each line with a fading gradient. */
  gradient?: boolean
}

/** Responsive line chart (or area chart with `gradient`) in theme colours. Needs the optional `recharts` peer. */
export function LineChart<T extends object = Record<string, string | number>>({ gradient, ...props }: LineChartProps<T>) {
  const id = useId()
  const { data, series, formatValue, formatX, xKey } = props
  const tip = <Tooltip {...tooltip} formatter={(v) => (formatValue ? formatValue(Number(v)) : String(v))} labelFormatter={(l) => (formatX ? formatX(l as string | number) : l)} />
  return (
    <Frame {...props}>
      {gradient ? (
        <AreaChart data={data as T[]}>
          <defs>
            {series.map((s, i) => (
              <linearGradient key={s.key} id={`${id}${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={colour(s, i)} stopOpacity={0.35} />
                <stop offset="100%" stopColor={colour(s, i)} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <Axes {...{ formatValue, formatX, xKey }} />
          {tip}
          {series.map((s, i) => (
            <Area key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={colour(s, i)} strokeWidth={2} fill={`url(#${id}${s.key})`} />
          ))}
        </AreaChart>
      ) : (
        <RLineChart data={data as T[]}>
          <Axes {...{ formatValue, formatX, xKey }} />
          {tip}
          {series.map((s, i) => (
            <Line key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={colour(s, i)} strokeWidth={2} dot={false} />
          ))}
        </RLineChart>
      )}
    </Frame>
  )
}

export interface BarChartProps<T extends object = Record<string, string | number>> extends ChartProps<T> {
  /** Stack the series instead of grouping them. */
  stacked?: boolean
}

/** Responsive bar chart in theme colours. Needs the optional `recharts` peer. */
export function BarChart<T extends object = Record<string, string | number>>({ stacked, ...props }: BarChartProps<T>) {
  const { data, series, formatValue, formatX, xKey } = props
  return (
    <Frame {...props}>
      <RBarChart data={data as T[]}>
        <Axes {...{ formatValue, formatX, xKey }} />
        <Tooltip {...tooltip} formatter={(v) => (formatValue ? formatValue(Number(v)) : String(v))} labelFormatter={(l) => (formatX ? formatX(l as string | number) : l)} />
        {series.map((s, i) => (
          <Bar key={s.key} dataKey={s.key} name={s.label} fill={colour(s, i)} stackId={stacked ? 'a' : undefined} radius={stacked ? 0 : [4, 4, 0, 0]} />
        ))}
      </RBarChart>
    </Frame>
  )
}
