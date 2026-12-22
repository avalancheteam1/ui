'use client'

import { useId, type ReactNode } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart as RBarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  Pie,
  PieChart,
  ReferenceLine,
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
  /** Show a legend with the series names under the chart. */
  legend?: boolean
  /** Required: describes the chart for screen readers. A visually hidden data table is rendered next to it. */
  'aria-label': string
  className?: string
}

const colour = (s: ChartSeries, i: number) => `var(--t1-${s.tone ?? order[i % order.length]})`
// Past the ninth series the colours repeat; a dash pattern keeps the repeats apart (a line is never told apart by colour alone).
const dashes = ['6 3', '2 3', '8 3 2 3']
const dash = (s: ChartSeries, i: number) => (s.tone || i < order.length ? undefined : dashes[(Math.floor(i / order.length) - 1) % dashes.length])
const legendProps = { iconType: 'plainline', wrapperStyle: { fontSize: 12, color: 'var(--t1-fg-muted)' } } as const
const axis = { stroke: 'var(--t1-border)', tick: { fill: 'var(--t1-fg-muted)', fontSize: 12 }, tickLine: false } as const
const tooltip = {
  contentStyle: { background: 'var(--t1-surface)', border: '1px solid var(--t1-border)', borderRadius: 8, color: 'var(--t1-fg)' },
  labelStyle: { color: 'var(--t1-fg-strong)' },
  cursor: { stroke: 'var(--t1-border)', fill: 'var(--t1-border)', fillOpacity: 0.3 },
} as const

/** A gap (`null`, missing, not a number) is an empty cell, never 0. */
const cellText = (v: unknown, format: (value: number) => string) => (v == null || v === '' || !Number.isFinite(Number(v)) ? '' : format(Number(v)))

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
                <td key={s.key}>{cellText((row as Record<string, unknown>)[s.key], fv)}</td>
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
  /** Draw a line across a gap (a `null` or missing value) instead of breaking it. */
  connectNulls?: boolean
  /** Horizontal guide lines, e.g. a target or a limit. The label is drawn at the end of the line. */
  referenceLines?: readonly { value: number; label?: string; tone?: ChartTone }[]
}

/** Responsive line chart (or area chart with `gradient`) in theme colours. Needs the optional `recharts` peer. */
export function LineChart<T extends object = Record<string, string | number>>({ gradient, connectNulls, referenceLines, ...props }: LineChartProps<T>) {
  const id = useId()
  const { data, series, formatValue, formatX, xKey } = props
  const guides = referenceLines?.map((r, i) => (
    <ReferenceLine key={i} y={r.value} stroke={`var(--t1-${r.tone ?? 'fg-muted'})`} strokeDasharray="4 4" label={r.label ? { value: r.label, position: 'insideTopRight', fill: 'var(--t1-fg-muted)', fontSize: 12 } : undefined} />
  ))
  const legend = props.legend ? <Legend {...legendProps} /> : null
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
          {guides}
          {legend}
          {series.map((s, i) => (
            <Area key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={colour(s, i)} strokeWidth={2} strokeDasharray={dash(s, i)} connectNulls={connectNulls} fill={`url(#${id}${s.key})`} />
          ))}
        </AreaChart>
      ) : (
        <RLineChart data={data as T[]}>
          <Axes {...{ formatValue, formatX, xKey }} />
          {tip}
          {guides}
          {legend}
          {series.map((s, i) => (
            <Line key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={colour(s, i)} strokeWidth={2} strokeDasharray={dash(s, i)} connectNulls={connectNulls} dot={false} />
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
        {props.legend && <Legend {...legendProps} iconType="square" />}
        {series.map((s, i) => (
          <Bar key={s.key} dataKey={s.key} name={s.label} fill={colour(s, i)} stackId={stacked ? 'a' : undefined} radius={stacked ? 0 : [4, 4, 0, 0]} />
        ))}
      </RBarChart>
    </Frame>
  )
}

export interface DonutSlice {
  key: string
  label: string
  value: number
  /** Defaults to the same cycle as the series: accent, then cat-1 to cat-8. */
  tone?: ChartTone
}

export interface DonutChartProps {
  data: readonly DonutSlice[]
  /** Default 240. */
  height?: number
  formatValue?: (value: number) => string
  /** Content in the hole, e.g. the total. */
  center?: ReactNode
  /** Legend under the chart. Default true: a slice is named by the legend, not by colour alone. */
  legend?: boolean
  /** Required: describes the chart for screen readers. A visually hidden data table is rendered next to it. */
  'aria-label': string
  className?: string
}

/** Responsive donut chart in theme colours. Slices with a value of 0 or less are left out. Needs the optional `recharts` peer. */
export function DonutChart({ data, height = 240, formatValue, center, legend = true, className, ...rest }: DonutChartProps) {
  const fv = formatValue ?? String
  const slices = data.filter((d) => Number.isFinite(d.value) && d.value > 0)
  const total = slices.reduce((sum, d) => sum + d.value, 0)
  return (
    <div className={cn('relative min-w-0', className)}>
      <div role="img" aria-label={rest['aria-label']} style={{ height }}>
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height }}>
          <PieChart>
            <Tooltip {...tooltip} formatter={(v) => fv(Number(v))} />
            {legend && <Legend {...legendProps} iconType="circle" />}
            <Pie data={slices as DonutSlice[]} dataKey="value" nameKey="label" innerRadius="60%" outerRadius="90%" paddingAngle={slices.length > 1 ? 2 : 0} stroke="var(--t1-surface)" isAnimationActive={false}>
              {slices.map((s, i) => (
                <Cell key={s.key} fill={`var(--t1-${s.tone ?? order[i % order.length]})`} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
      {center && <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-center text-center" style={{ height: legend ? height - 32 : height }}>{center}</div>}
      <table className="sr-only">
        <caption>{rest['aria-label']}</caption>
        <tbody>
          {slices.map((s) => (
            <tr key={s.key}>
              <th scope="row">{s.label}</th>
              <td>{fv(s.value)}</td>
              <td>{`${Math.round((s.value / total) * 100)}%`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
