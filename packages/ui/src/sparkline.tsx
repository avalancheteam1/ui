import type { ComponentProps } from 'react'
import { cn } from './utils'

/**
 * SVG path data for a sparkline: `line` through the points, `area` closes it down to the bottom edge.
 * Values scale from 0 (or the lowest negative value) to the highest; a 2px inset keeps the stroke inside.
 */
export function sparklinePaths(data: readonly number[], width: number, height: number): { line: string; area: string } {
  if (data.length === 0) return { line: '', area: '' }
  // ponytail: one point draws a flat line across the full width.
  const values = data.length === 1 ? [data[0]!, data[0]!] : data
  const min = Math.min(...values, 0)
  const span = Math.max(...values) - min || 1
  const step = width / (values.length - 1)
  const line = values
    .map((v, i) => `${i === 0 ? 'M' : 'L'} ${round(i * step)} ${round(height - 2 - ((v - min) / span) * (height - 4))}`)
    .join(' ')
  return { line, area: `${line} L ${width} ${height} L 0 ${height} Z` }
}

const round = (n: number) => Math.round(n * 100) / 100

export interface SparklineProps extends Omit<ComponentProps<'svg'>, 'children'> {
  data: readonly number[]
  /** Default 120. */
  width?: number
  /** Default 36. */
  height?: number
  /** Opacity of the area under the line, 0 for none. Default 0.15. */
  fillOpacity?: number
}

/**
 * Dependency-free inline SVG trend line. Draws in `currentColor` (default the accent text colour; set `className="text-tone-success"`).
 * Decorative unless you pass `aria-label`.
 */
export function Sparkline({ data, width = 120, height = 36, fillOpacity = 0.15, className, ...props }: SparklineProps) {
  const { line, area } = sparklinePaths(data, width, height)
  const labelled = props['aria-label'] != null || props['aria-labelledby'] != null
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role={labelled ? 'img' : undefined}
      aria-hidden={labelled ? undefined : true}
      {...props}
      className={cn('shrink-0 overflow-visible text-fg-accent', className)}
    >
      {line && (
        <>
          {fillOpacity > 0 && <path d={area} fill="currentColor" fillOpacity={fillOpacity} />}
          <path d={line} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}
