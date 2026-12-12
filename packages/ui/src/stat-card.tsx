'use client'

import { useRender } from '@base-ui/react/use-render'
import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react'
import type { ReactElement, ReactNode } from 'react'
import { Card } from './card'
import { numberFormat } from './internal/number-format'
import { useLabels, useLocale } from './labels'
import { Skeleton } from './skeleton'
import { Sparkline } from './sparkline'
import { cn } from './utils'

const TONE = {
  accent: { bg: 'bg-accent-soft', fg: 'text-fg-accent' },
  neutral: { bg: 'bg-tone-neutral-soft', fg: 'text-tone-neutral' },
  info: { bg: 'bg-tone-info-soft', fg: 'text-tone-info' },
  success: { bg: 'bg-tone-success-soft', fg: 'text-tone-success' },
  warning: { bg: 'bg-tone-warning-soft', fg: 'text-tone-warning' },
  danger: { bg: 'bg-tone-danger-soft', fg: 'text-tone-danger' },
  'cat-1': { bg: 'bg-tone-cat-1-soft', fg: 'text-tone-cat-1' },
  'cat-2': { bg: 'bg-tone-cat-2-soft', fg: 'text-tone-cat-2' },
  'cat-3': { bg: 'bg-tone-cat-3-soft', fg: 'text-tone-cat-3' },
  'cat-4': { bg: 'bg-tone-cat-4-soft', fg: 'text-tone-cat-4' },
  'cat-5': { bg: 'bg-tone-cat-5-soft', fg: 'text-tone-cat-5' },
  'cat-6': { bg: 'bg-tone-cat-6-soft', fg: 'text-tone-cat-6' },
  'cat-7': { bg: 'bg-tone-cat-7-soft', fg: 'text-tone-cat-7' },
  'cat-8': { bg: 'bg-tone-cat-8-soft', fg: 'text-tone-cat-8' },
} as const

export interface StatCardProps {
  label: ReactNode
  /** Numbers are formatted for the `LabelsProvider` locale (default `en-US`); strings (e.g. "$5K") are shown as they are; `null` shows `labels.empty`. */
  value: number | string | null | undefined
  /** Muted figure after the value, e.g. "/ 40%". */
  valueSuffix?: ReactNode
  /** Decorative icon in a tinted tile. */
  icon?: ReactNode
  /** Colour of the icon tile and sparkline. Default `accent`. */
  tone?: keyof typeof TONE
  /** Colours the value itself, e.g. `danger` for a negative figure. Default: the strong text colour. */
  valueTone?: keyof typeof TONE
  /** Change in percent; positive is shown as up (success), negative as down (danger). */
  trend?: number | null
  /** Shown in the footer when there is no trend. */
  helperText?: ReactNode
  sparklineData?: readonly number[]
  /** Custom mini chart in the footer, replaces the sparkline. */
  chart?: ReactNode
  loading?: boolean
  /** Makes the whole card a link: `render={<a href="/members" />}` or your router's link. */
  render?: ReactElement
  /** `up`/`down` are read by screen readers before the trend; `period` follows it; `empty` replaces a null value. */
  labels?: Partial<{ up: string; down: string; period: string; empty: string }>
  className?: string
}

/** Dashboard metric: label, big value, optional icon, trend and sparkline. Built on Card. */
export function StatCard({
  label,
  value,
  valueSuffix,
  icon,
  tone = 'accent',
  valueTone,
  trend,
  helperText,
  sparklineData,
  chart,
  loading,
  render,
  labels: labelsProp,
  className,
}: StatCardProps) {
  const labels = useLabels('statCard', labelsProp)
  const locale = useLocale()
  const up = (trend ?? 0) >= 0
  const Arrow = up ? ArrowUpRight : ArrowDownRight

  const body = useRender({
    defaultTagName: 'div',
    render,
    props: {
      className: cn('group block p-5', render && 'rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'),
      children: (
        <>
          <div className="flex items-start gap-3">
            {icon && (
              <span aria-hidden="true" className={cn('flex size-11 shrink-0 items-center justify-center rounded-control [&>svg]:size-5', TONE[tone].bg, TONE[tone].fg)}>
                {icon}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-fg-muted">{label}</p>
              {loading ? (
                <Skeleton className="mt-1.5 h-8 w-16" />
              ) : (
                <p className={cn('mt-0.5 text-3xl leading-tight font-bold tabular-nums', valueTone ? TONE[valueTone].fg : 'text-fg-strong')}>
                  <span>{value == null ? labels.empty : typeof value === 'number' ? numberFormat(locale).format(value) : value}</span>
                  {value != null && valueSuffix && <span className="ms-1.5 text-xl font-semibold text-fg-muted">{valueSuffix}</span>}
                </p>
              )}
            </div>
            {render && (
              <ArrowRight
                aria-hidden="true"
                className="mt-1 size-4 shrink-0 text-fg-muted transition rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5 group-hover:translate-x-0.5 group-hover:text-fg-strong motion-reduce:transition-none"
              />
            )}
          </div>
          <div className="mt-4 flex min-h-11 items-end justify-between gap-3">
            {loading ? (
              <Skeleton className="h-4 w-32" />
            ) : trend != null ? (
              <p className={cn('flex items-center gap-1 text-xs font-medium', up ? 'text-tone-success' : 'text-tone-danger')}>
                <Arrow aria-hidden="true" className="size-3" />
                <span className="sr-only">{up ? labels.up : labels.down}</span>
                <span>{`${numberFormat(locale).format(Math.abs(trend))}%`}</span>
                <span className="font-normal text-fg-muted">{labels.period}</span>
              </p>
            ) : helperText ? (
              <p className="text-xs text-fg-muted">{helperText}</p>
            ) : (
              <span />
            )}
            {!loading &&
              (chart ??
                (sparklineData && sparklineData.length > 0 && (
                  <Sparkline data={sparklineData} className={TONE[tone].fg} />
                )))}
          </div>
        </>
      ),
    },
  })

  return (
    <Card interactive={!!render} className={cn('overflow-hidden p-0', className)}>
      {body}
    </Card>
  )
}
