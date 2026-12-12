'use client'

import type { ComponentProps, ReactNode } from 'react'
import { numberFormat } from './internal/number-format'
import { useLabels, useLocale, type LabelsOf } from './labels'
import { cn } from './utils'

const tones = {
  accent: 'bg-accent',
  neutral: 'bg-tone-neutral',
  info: 'bg-tone-info',
  success: 'bg-tone-success',
  warning: 'bg-tone-warning',
  danger: 'bg-tone-danger',
  'cat-1': 'bg-tone-cat-1',
  'cat-2': 'bg-tone-cat-2',
  'cat-3': 'bg-tone-cat-3',
  'cat-4': 'bg-tone-cat-4',
  'cat-5': 'bg-tone-cat-5',
  'cat-6': 'bg-tone-cat-6',
  'cat-7': 'bg-tone-cat-7',
  'cat-8': 'bg-tone-cat-8',
}

export type BarListTone = keyof typeof tones

export interface BarListRow {
  /** Stable React key; defaults to the row index. */
  key?: string
  /** Text, or a node with an avatar or logo before the text. Long text wraps. */
  label: ReactNode
  value: number
  /** Secondary line under the bar. */
  hint?: ReactNode
  /** Colour of this row's bar. Default: the list's `tone`. */
  tone?: BarListTone
}

export interface BarListProps extends Omit<ComponentProps<'div'>, 'children'> {
  rows: readonly BarListRow[]
  /** Value of a full bar. Default: the largest value. */
  max?: number
  /** Default: `Intl.NumberFormat` with the provider locale. */
  formatValue?: (n: number) => string
  /** Shown after each value, e.g. `km` or `votes`. */
  unit?: string
  /** Bar colour. Default `accent`. */
  tone?: BarListTone
  labels?: LabelsOf<'barList'>
}

const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n)

/** Ranked horizontal bars: label, formatted value and a proportional bar per row. */
export function BarList({ rows, max, formatValue, unit, tone = 'accent', labels, className, ...props }: BarListProps) {
  const t = useLabels('barList', labels)
  const locale = useLocale()
  const list = Array.isArray(rows) ? rows : []
  const top = finite(max) ? max : Math.max(0, ...list.map((r) => r?.value).filter(finite))
  const format = formatValue ?? numberFormat(locale).format

  return (
    <div {...props} className={cn('text-sm', className)}>
      {list.length === 0 ? (
        <p className="text-fg-muted">{t.empty}</p>
      ) : (
        <ol className="grid gap-3">
          {list.map((row, i) => {
            const value = row?.value
            const ok = finite(value)
            const percent = ok && top > 0 ? Math.min(Math.max(value / top, 0), 1) * 100 : 0
            const text = ok ? format(value) : ''
            const label = row?.label
            return (
              <li key={row?.key ?? i} className="grid gap-1">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-2 text-fg">
                    {typeof label === 'string' || typeof label === 'number' ? (
                      <span key={label} className="break-words">
                        {label}
                      </span>
                    ) : (
                      label
                    )}
                  </span>
                  <span className="flex shrink-0 items-baseline gap-1 tabular-nums">
                    {ok ? (
                      <span key={text} className="font-medium text-fg-strong">
                        {text}
                      </span>
                    ) : (
                      // A lone dash is not read by screen readers at default punctuation: say it.
                      <span key="none" className="font-medium text-fg-strong">
                        <span aria-hidden="true">{t.noValue}</span>
                        <span className="sr-only">{t.noValueText}</span>
                      </span>
                    )}
                    {unit && ok ? <span className="text-xs text-fg-muted">{unit}</span> : null}
                  </span>
                </div>
                <div aria-hidden="true" className="h-2 overflow-hidden rounded-pill bg-surface-2 forced-colors:border forced-colors:border-[CanvasText]">
                  <div
                    className={cn('h-full rounded-pill transition-[width] duration-(--t1-duration) ease-t1 motion-reduce:transition-none forced-colors:bg-[CanvasText]', tones[(row?.tone ?? tone) as BarListTone] ?? tones[tone] ?? tones.accent)}
                    style={{ width: `${percent}%` }}
                  />
                </div>
                {row?.hint != null && <div className="text-xs text-fg-muted">{row.hint}</div>}
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}
