'use client'

import { SlidersHorizontal } from 'lucide-react'
import { useId, type ComponentProps, type ReactNode } from 'react'
import { Button } from './button'
import { useControlled } from './internal/use-controlled'
import { useLabels, type LabelsOf } from './labels'
import { cn } from './utils'

export interface FilterBarProps extends ComponentProps<'div'> {
  /** Always visible at the start of the row, usually a `SearchInput`. */
  search?: ReactNode
  /** How many of the filters in `children` are set: the count on the phone button. */
  activeCount?: number
  /** Always visible at the end of the row, e.g. a Display menu. */
  end?: ReactNode
  /** Whether the filters show on a phone. From `sm` up they always do. */
  open?: boolean
  /** Default: open when a filter is set, so an opened link shows what narrows the list. */
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  labels?: LabelsOf<'filterBar'>
}

/** Filter row of a list. From `sm` up one wrapping row; on a phone the filters (`children`) sit behind a "Filters (n)" button. */
export function FilterBar({ search, activeCount = 0, end, open: openProp, defaultOpen, onOpenChange, labels: labelsProp, className, children, ...props }: FilterBarProps) {
  const labels = useLabels('filterBar', labelsProp)
  const [open, setOpen] = useControlled(openProp, defaultOpen ?? activeCount > 0, onOpenChange)
  const id = useId()
  return (
    <div {...props} className={cn('flex flex-wrap items-center gap-2', className)}>
      {/* SearchInput fills its parent, so a bare one would take a row of its own. */}
      {search && <div className="min-w-0 flex-1 basis-48 sm:max-w-xs">{search}</div>}
      <Button variant="secondary" className="sm:hidden" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <SlidersHorizontal aria-hidden="true" className="size-4" />
        {labels.filters(activeCount)}
      </Button>
      {/* `contents`: the controls stay items of the row. Library controls are full width, so they are sized to their content from sm up. */}
      <div id={id} className={cn('contents sm:*:w-auto', !open && 'max-sm:hidden')}>
        {children}
      </div>
      {end}
    </div>
  )
}
