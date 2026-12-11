'use client'

import type { ComponentProps, ReactNode } from 'react'
import { useLocale } from './labels'
import { cn } from './utils'

const tones = {
  neutral: 'bg-tone-neutral-soft text-tone-neutral',
  info: 'bg-tone-info-soft text-tone-info',
  success: 'bg-tone-success-soft text-tone-success',
  warning: 'bg-tone-warning-soft text-tone-warning',
  danger: 'bg-tone-danger-soft text-tone-danger',
}

export interface TimelineItem {
  id: string
  /** Decorative icon in the tile. Without it a small dot is drawn. */
  icon?: ReactNode
  tone?: keyof typeof tones
  title: ReactNode
  at: Date | string
  body?: ReactNode
  meta?: ReactNode
}

export interface TimelineProps extends Omit<ComponentProps<'ol'>, 'children'> {
  items: readonly TimelineItem[]
  /** Format the timestamp, e.g. as relative time. Default: `Intl` medium date and short time. */
  formatAt?: (at: Date) => string
  /** Smaller tiles and tighter spacing. */
  compact?: boolean
}

const defaultFormat = (d: Date, locale: string) => new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(d)

/** Vertical feed of dated items with tinted icon tiles joined by a line. */
export function Timeline({ items, formatAt, compact = false, className, ...props }: TimelineProps) {
  const locale = useLocale()
  return (
    <ol {...props} className={cn('m-0 list-none p-0', className)}>
      {items.map((item, i) => {
        const at = new Date(item.at)
        return (
          <li key={item.id} className={cn('relative flex gap-3', i < items.length - 1 && (compact ? 'pb-4' : 'pb-6'))}>
            {i < items.length - 1 && (
              <span aria-hidden="true" className={cn('absolute top-0 bottom-0 w-px bg-border', compact ? 'left-3' : 'left-4')} />
            )}
            <span
              aria-hidden="true"
              className={cn(
                'relative flex shrink-0 items-center justify-center rounded-control',
                compact ? 'size-6 [&>svg]:size-3.5' : 'size-8 [&>svg]:size-4',
                tones[item.tone ?? 'neutral'],
              )}
            >
              {item.icon ?? <span className="size-1.5 rounded-pill bg-current" />}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <div className="font-medium text-fg-strong">{item.title}</div>
                <time dateTime={at.toISOString()} suppressHydrationWarning className="text-xs text-fg-muted">
                  {formatAt ? formatAt(at) : defaultFormat(at, locale)}
                </time>
              </div>
              {item.body && <div className="mt-0.5 text-sm text-fg">{item.body}</div>}
              {item.meta && <div className="mt-1 text-xs text-fg-muted">{item.meta}</div>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
