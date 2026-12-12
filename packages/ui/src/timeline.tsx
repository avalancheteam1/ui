'use client'

import type { ComponentProps, ReactNode } from 'react'
import { canonicalLocale } from './internal/locale'
import { useExplicitLocale, useLabels, type LabelsOf } from './labels'
import { cn, formatDateTime, toIso } from './utils'

const tones = {
  neutral: 'bg-tone-neutral-soft text-tone-neutral',
  info: 'bg-tone-info-soft text-tone-info',
  success: 'bg-tone-success-soft text-tone-success',
  warning: 'bg-tone-warning-soft text-tone-warning',
  danger: 'bg-tone-danger-soft text-tone-danger',
  'cat-1': 'bg-tone-cat-1-soft text-tone-cat-1',
  'cat-2': 'bg-tone-cat-2-soft text-tone-cat-2',
  'cat-3': 'bg-tone-cat-3-soft text-tone-cat-3',
  'cat-4': 'bg-tone-cat-4-soft text-tone-cat-4',
  'cat-5': 'bg-tone-cat-5-soft text-tone-cat-5',
  'cat-6': 'bg-tone-cat-6-soft text-tone-cat-6',
  'cat-7': 'bg-tone-cat-7-soft text-tone-cat-7',
  'cat-8': 'bg-tone-cat-8-soft text-tone-cat-8',
}

export interface TimelineItem {
  id: string
  /** Decorative icon in the tile. Without it a small dot is drawn. */
  icon?: ReactNode
  tone?: keyof typeof tones
  title: ReactNode
  /** When it happened or will happen. Optional: a stage list has no dates. */
  at?: Date | string
  /** `done` (default), `active` (the current stage: `aria-current="step"`, ringed tile) or `upcoming` (dimmed, no fill). Each is also named for screen readers. */
  state?: 'done' | 'active' | 'upcoming'
  body?: ReactNode
  meta?: ReactNode
  /** Content under the body, e.g. a nested list of sub-stages or a progress bar. */
  children?: ReactNode
}

export interface TimelineProps extends Omit<ComponentProps<'ol'>, 'children'> {
  items: readonly TimelineItem[]
  /** Format the timestamp, e.g. as relative time. Default: `Intl` medium date and short time. */
  formatAt?: (at: Date) => string
  /** Smaller tiles and tighter spacing. */
  compact?: boolean
  labels?: LabelsOf<'timeline'>
  /** Group items under a heading per month (needs `at`; items without it stay in the group before). */
  groupByMonth?: boolean
}

const defaultFormat = (d: Date, locale?: string) => formatDateTime(d, { locale })

/** Vertical feed of dated items with tinted icon tiles joined by a line. */
export function Timeline({ items, formatAt, compact = false, groupByMonth = false, labels, className, ...props }: TimelineProps) {
  const locale = useExplicitLocale()
  const l = useLabels('timeline', labels)
  if (groupByMonth) {
    const groups: { key: string; at: Date | null; items: TimelineItem[] }[] = []
    for (const item of items) {
      const at = item.at === undefined ? null : new Date(item.at)
      const valid = at && !Number.isNaN(at.getTime())
      const key = valid ? `${at.getFullYear()}-${at.getMonth()}` : (groups.at(-1)?.key ?? 'none')
      const last = groups.at(-1)
      if (last && last.key === key) last.items.push(item)
      else groups.push({ key, at: valid ? at : null, items: [item] })
    }
    return (
      <div className={className}>
        {groups.map((g) => (
          <section key={g.key} className="mb-4 last:mb-0">
            {g.at && (
              <h3 className="mb-2 text-xs font-medium tracking-wide text-fg-muted uppercase">
                {new Intl.DateTimeFormat(canonicalLocale(locale), { month: 'long', year: 'numeric' }).format(g.at)}
              </h3>
            )}
            <Timeline {...props} items={g.items} formatAt={formatAt} compact={compact} labels={labels} />
          </section>
        ))}
      </div>
    )
  }
  return (
    <ol {...props} className={cn('m-0 list-none p-0', className)}>
      {items.map((item, i) => {
        const at = item.at === undefined ? null : new Date(item.at)
        const state = item.state ?? 'done'
        return (
          <li key={item.id} aria-current={state === 'active' ? 'step' : undefined} className={cn('relative flex gap-3', i < items.length - 1 && (compact ? 'pb-4' : 'pb-6'), state === 'upcoming' && 'opacity-70')}>
            {i < items.length - 1 && (
              <span aria-hidden="true" className={cn('absolute top-0 bottom-0 w-px bg-border', compact ? 'start-3' : 'start-4')} />
            )}
            <span
              aria-hidden="true"
              className={cn(
                'relative flex shrink-0 items-center justify-center rounded-control',
                compact ? 'size-6 [&>svg]:size-3.5' : 'size-8 [&>svg]:size-4',
                state === 'upcoming' ? 'border border-dashed border-border bg-transparent text-fg-muted' : tones[item.tone ?? 'neutral'],
                state === 'active' && 'ring-2 ring-accent ring-offset-2 ring-offset-surface forced-colors:outline-2 forced-colors:outline-[Highlight]',
              )}
            >
              {item.icon ?? <span className="size-1.5 rounded-pill bg-current" />}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <div className="font-medium text-fg-strong">
                  {state !== 'done' && <span className="sr-only">{`${state === 'active' ? l.active : l.upcoming}: `}</span>}
                  <span>{item.title}</span>
                </div>
                {at ? (
                  <time dateTime={toIso(at)} suppressHydrationWarning className="text-xs text-fg-muted">
                    {toIso(at) ? (formatAt ? formatAt(at) : defaultFormat(at, locale)) : ''}
                  </time>
                ) : null}
              </div>
              {item.body && <div className="mt-0.5 text-sm text-fg">{item.body}</div>}
              {item.meta && <div className="mt-1 text-xs text-fg-muted">{item.meta}</div>}
              {item.children && <div className="mt-2">{item.children}</div>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
