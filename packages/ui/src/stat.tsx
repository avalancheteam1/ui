import type { ComponentProps, ReactNode } from 'react'
import { cn } from './utils'

const columns = { 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-3', 4: 'sm:grid-cols-2 lg:grid-cols-4' }

export interface StatGridProps extends ComponentProps<'dl'> {
  /** Columns from sm up (stacked below). Default 3. */
  columns?: keyof typeof columns
}

/** Key figures in columns divided by hairlines. Children are `Stat`s. */
export function StatGrid({ columns: cols = 3, className, ...props }: StatGridProps) {
  return (
    <dl
      {...props}
      className={cn(
        'grid divide-y divide-border border-y border-border sm:divide-y-0',
        columns[cols],
        // Vertical hairline between neighbours in a row; lg 4-up and sm 2-up wrap, so draw it per cell.
        '[&>*]:sm:border-s [&>*]:sm:border-border',
        cols === 4 ? '[&>*:nth-child(2n+1)]:sm:border-s-0 [&>*:nth-child(2n+1)]:lg:border-s [&>*:nth-child(4n+1)]:lg:border-s-0' : cols === 2 ? '[&>*:nth-child(2n+1)]:sm:border-s-0' : '[&>*:nth-child(3n+1)]:sm:border-s-0',
        className,
      )}
    />
  )
}

export interface StatProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** The figure. A trailing "+" (as in "600+") is drawn in Ava Red. */
  value: ReactNode
  label: ReactNode
}

/** One key figure: large Kanit value with its label below. Use inside `StatGrid`. */
export function Stat({ value, label, className, ...props }: StatProps) {
  const plus = typeof value === 'string' && value.endsWith('+')
  return (
    <div {...props} className={cn('flex min-w-0 flex-col gap-3 px-0 py-7 sm:px-8', className)}>
      <dt className="order-2 text-sm text-fg-muted">{label}</dt>
      <dd className="font-heading text-4xl leading-none font-medium tracking-[-0.03em] text-fg-strong sm:text-5xl">
        {plus ? (
          <>
            <span>{value.slice(0, -1)}</span>
            <span className="text-accent">+</span>
          </>
        ) : (
          value
        )}
      </dd>
    </div>
  )
}
