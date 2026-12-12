'use client'

import { createContext, useContext, type ComponentProps, type ReactNode } from 'react'
import { cn } from './utils'

type Layout = 'rows' | 'grid'
const LayoutContext = createContext<Layout>('rows')

const itemClass: Record<Layout, string> = {
  rows: 'grid gap-1 py-3 @md:grid-cols-[minmax(6rem,12rem)_minmax(0,1fr)] @md:gap-4',
  grid: 'min-w-0',
}

export interface DetailListProps extends ComponentProps<'dl'> {
  /** Label/value pairs. Alternatively pass DetailItem children. */
  items?: { label: ReactNode; value: ReactNode }[]
  /**
   * `rows` (default): divided rows, label beside the value once the list is 28rem wide.
   * `grid`: label above value, two columns once the list is 28rem wide (compact detail panels).
   */
  layout?: Layout
}

/** Label/value pairs as a description list. Layout follows the list's own width (container query for `rows`, grid tracks for `grid`), so it works in drawers and cards. */
export function DetailList({ items, layout = 'rows', className, children, ...props }: DetailListProps) {
  return (
    <dl
      {...props}
      className={cn(
        // `rows` items query the list as a container. `grid`: tracks of at least half the width (minus half the gap) never fit more than two, and one below about 28rem.
        layout === 'rows' ? '@container divide-y divide-border' : 'grid grid-cols-[repeat(auto-fill,minmax(max(13.25rem,calc(50%-0.75rem)),1fr))] gap-x-6 gap-y-3',
        className,
      )}
    >
      <LayoutContext value={layout}>
        {items?.map((item, i) => (
          <DetailItem key={i} label={item.label}>
            {item.value}
          </DetailItem>
        ))}
        {children}
      </LayoutContext>
    </dl>
  )
}

export interface DetailItemProps extends Omit<ComponentProps<'div'>, 'children'> {
  label: ReactNode
  children?: ReactNode
}

/** One label/value pair inside DetailList. */
export function DetailItem({ label, children, className, ...props }: DetailItemProps) {
  const layout = useContext(LayoutContext)
  return (
    <div {...props} className={cn(itemClass[layout], className)}>
      <dt className="text-sm text-fg-muted">{label}</dt>
      <dd className={cn('min-w-0 text-sm break-words text-fg-strong', layout === 'grid' && 'mt-0.5')}>{children}</dd>
    </div>
  )
}
