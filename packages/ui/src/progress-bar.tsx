import type { ComponentProps } from 'react'
import { cn } from './utils'

const tones = {
  neutral: 'bg-tone-neutral',
  accent: 'bg-accent',
  info: 'bg-tone-info',
  success: 'bg-tone-success',
  warning: 'bg-tone-warning',
  danger: 'bg-tone-danger',
}

export interface ProgressBarProps extends Omit<ComponentProps<'div'>, 'children'> {
  value: number
  max?: number
  tone?: keyof typeof tones
  /** Shows the rounded percentage ("42%") after the bar. `className` then styles the wrapper of bar and text. */
  showValue?: boolean
  /** Minimum drawn fill width in percent, so tiny progress stays visible. Does not change the reported value. */
  minPercent?: number
  /** Classes for the track (the bar element). */
  trackClassName?: string
  /** Classes for the fill. */
  fillClassName?: string
  /** Opt-in: once `value >= max` the fill uses this tone instead of `tone`. */
  completeTone?: keyof typeof tones
  /** Accessible name. Required unless `aria-labelledby` is set. */
  'aria-label'?: string
}

/** Determinate progress bar with `role="progressbar"`. */
export function ProgressBar({ value, max = 100, tone = 'accent', showValue = false, minPercent = 0, trackClassName, fillClassName, completeTone, className, ...props }: ProgressBarProps) {
  const clamped = Math.min(Math.max(value, 0), max)
  const percent = max > 0 ? (clamped / max) * 100 : 0
  const bar = (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={clamped}
      {...props}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-surface-2 forced-colors:border forced-colors:border-[CanvasText]', showValue ? 'flex-1' : className, trackClassName)}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-(--t1-duration) ease-t1 motion-reduce:transition-none forced-colors:bg-[Highlight]', tones[completeTone && value >= max ? completeTone : tone], fillClassName)}
        style={{ width: `${Math.max(minPercent, percent)}%` }}
      />
    </div>
  )
  if (!showValue) return bar
  return (
    <div className={cn('flex items-center gap-2', className)}>
      {bar}
      <span aria-hidden="true" className="w-10 shrink-0 text-end text-xs text-fg-muted tabular-nums">
        {`${Math.round(percent)}%`}
      </span>
    </div>
  )
}
