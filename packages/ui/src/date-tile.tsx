import { canonicalLocale } from './internal/locale'
import type { ComponentProps } from 'react'
import { cn } from './utils'

const sizes = {
  sm: { box: 'size-12', month: 'text-[0.625rem]', day: 'text-lg' },
  md: { box: 'size-16', month: 'text-xs', day: 'text-2xl' },
}

export interface DateTileProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Local calendar date. */
  date: Date
  size?: keyof typeof sizes
  /** Also show the short weekday (md only). */
  weekday?: boolean
  /** Colours the month band in the accent colour. */
  accent?: boolean
  /** BCP 47 tag. Defaults to the runtime locale. */
  locale?: string
}

/** Calendar-leaf tile with month abbreviation and day number. Presentational; the full date is the accessible name. */
export function DateTile({ date, size = 'md', weekday, accent, locale, className, ...props }: DateTileProps) {
  const s = sizes[size]
  const valid = !Number.isNaN(date.getTime())
  const fmt = (o: Intl.DateTimeFormatOptions) => (valid ? new Intl.DateTimeFormat(canonicalLocale(locale), o).format(date) : '')
  return (
    <div
      role={valid ? 'img' : undefined}
      aria-hidden={valid ? undefined : true}
      aria-label={fmt({ dateStyle: 'full' }) || undefined}
      // Page translators mistranslate lone abbreviations ("Thu", "Sat", "May") and the tile has no room for longer text.
      translate="no"
      {...props}
      className={cn('inline-flex shrink-0 flex-col items-center justify-center overflow-hidden rounded-card border border-border bg-surface-2 text-center leading-none', s.box, className)}
    >
      <span aria-hidden="true" className={cn('font-semibold tracking-wider uppercase', s.month, accent ? 'text-fg-accent' : 'text-fg-muted')}>
        {fmt({ month: 'short' })}
      </span>
      <span aria-hidden="true" className={cn('mt-0.5 font-heading font-medium text-fg-strong', s.day)}>
        {valid ? date.getDate() : ''}
      </span>
      {weekday && size === 'md' && (
        <span aria-hidden="true" className="mt-0.5 text-[0.625rem] text-fg-muted">
          {fmt({ weekday: 'short' })}
        </span>
      )}
    </div>
  )
}
