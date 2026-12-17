'use client'

import type { ComponentProps } from 'react'
import { numberFormat } from './internal/number-format'
import { useLabels, useLocale, type LabelsOf } from './labels'
import { cn } from './utils'

const tones = {
  neutral: 'text-tone-neutral',
  accent: 'text-accent',
  info: 'text-tone-info',
  success: 'text-tone-success',
  warning: 'text-tone-warning',
  danger: 'text-tone-danger',
}

const sizes = {
  sm: { box: 'size-9 text-[10px]', stroke: 3 },
  md: { box: 'size-12 text-xs', stroke: 4 },
}

export interface ProgressRingProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** Percentage, 0 to 100 (clamped). `null`, `undefined` or `NaN` shows `labels.empty` and an empty ring. */
  value: number | null | undefined
  /** Colour of the arc; the number in the middle carries the value, so the colour is never the only cue. Default `accent`. */
  tone?: keyof typeof tones
  /** `sm` (36px, default) for table cells, `md` (48px). */
  size?: keyof typeof sizes
  labels?: LabelsOf<'progressRing'>
}

/** Small circular percentage (0 to 100) with the value in the middle, for table cells and reports. The value is read as text. */
export function ProgressRing({ value, tone = 'accent', size = 'sm', labels: override, className, ...props }: ProgressRingProps) {
  const labels = useLabels('progressRing', override)
  const locale = useLocale()
  const known = typeof value === 'number' && Number.isFinite(value)
  const percent = known ? Math.min(100, Math.max(0, value)) : 0
  const { box, stroke } = sizes[size]
  const r = 18 - stroke / 2
  return (
    <span {...props} className={cn('relative inline-flex shrink-0 items-center justify-center', box, className)}>
      <svg aria-hidden="true" viewBox="0 0 36 36" className="absolute inset-0 size-full -rotate-90">
        <circle cx="18" cy="18" r={r} fill="none" strokeWidth={stroke} className="stroke-surface-2 forced-colors:stroke-[GrayText]" />
        {percent > 0 && (
          <circle
            cx="18"
            cy="18"
            r={r}
            fill="none"
            strokeWidth={stroke}
            pathLength={100}
            strokeDasharray={`${percent} 100`}
            className={cn('stroke-current transition-[stroke-dasharray] duration-(--t1-duration) ease-t1 motion-reduce:transition-none forced-colors:stroke-[Highlight]', tones[tone])}
          />
        )}
      </svg>
      <span key={String(known)} translate={known ? 'no' : undefined} className="relative font-semibold text-fg-strong tabular-nums">
        {known ? numberFormat(locale, { style: 'percent', maximumFractionDigits: 0 }).format(percent / 100) : labels.empty}
      </span>
    </span>
  )
}
