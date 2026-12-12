import { ArrowDown, ArrowUp, Minus } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from './utils'

export interface TrendChipProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** The change: positive, negative or 0. `NaN`, `null` and `undefined` render nothing. */
  value: number | null | undefined
  /** Formats the absolute value. Default: the number as is. Pass `(n) => \`${n}%\`` or an `Intl.NumberFormat`'s `format`. */
  format?: (absolute: number) => string
  /** A rise is bad (cost, churn, errors): colours it the other way round. */
  inverse?: boolean
  /** Names the chip for screen readers when the number alone is unclear ("vs last month"). */
  label?: string
}

/** Small change indicator: arrow, signed number and a tone. The direction is in the arrow and the sign, never in the colour alone. */
export function TrendChip({ value, format = String, inverse = false, label, className, ...props }: TrendChipProps) {
  if (value === null || value === undefined || !Number.isFinite(value)) return null
  const dir = value > 0 ? 'up' : value < 0 ? 'down' : 'flat'
  const good = dir === 'flat' ? null : (dir === 'up') !== inverse
  const Icon = dir === 'up' ? ArrowUp : dir === 'down' ? ArrowDown : Minus
  const sign = dir === 'up' ? '+' : dir === 'down' ? '-' : ''
  return (
    <span
      {...props}
      className={cn(
        'inline-flex items-center gap-0.5 rounded-pill px-2 py-0.5 text-xs font-medium tabular-nums',
        good === null ? 'bg-tone-neutral-soft text-tone-neutral' : good ? 'bg-tone-success-soft text-tone-success' : 'bg-tone-danger-soft text-tone-danger',
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-3 shrink-0" />
      <span translate="no">{`${sign}${format(Math.abs(value))}`}</span>
      {label && <span className="sr-only">{label}</span>}
    </span>
  )
}
