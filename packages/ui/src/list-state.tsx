'use client'

import type { ReactNode } from 'react'
import { useLabels, type LabelsOf } from './labels'
import { cn } from './utils'
import { Button } from './button'
import { EmptyState } from './empty-state'
import { LoadError } from './load-error'
import { Spinner } from './spinner'

export interface ListStateProps {
  loading?: boolean
  /** Replaces the spinner while loading, e.g. a skeleton of the list. */
  loadingState?: ReactNode
  /**
   * While `loading`, keep showing `children` (dimmed, `aria-busy`) instead of the loading state: a refetch of a list that is already on screen.
   * The first load, with nothing to keep, still shows the loading state.
   */
  keepContent?: boolean
  /** Truthy shows the error state. A string or node is used as the message. */
  error?: ReactNode | boolean
  onRetry?: () => void
  /** Shows the empty state when true. */
  empty?: boolean
  /** Replaces the default EmptyState. */
  emptyState?: ReactNode
  /** Title of the default EmptyState. */
  emptyTitle?: ReactNode
  /** The list is empty because of active filters: the default empty state says so. */
  filtered?: boolean
  /** With `filtered`, shows a "Clear filters" link button in the default empty state. */
  onClearFilters?: () => void
  /** @deprecated Use `labels.loading`. */
  loadingLabel?: string
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'listState'>
  /** Bordered card frame around the list, dashed around the empty state. `empty` frames only the empty state, for a list with its own frame (`DataTable`). */
  frame?: boolean | 'empty'
  children?: ReactNode
}

/** Switches between loading, error, empty and the list itself, in that order. */
export function ListState({
  loading = false,
  loadingState,
  keepContent = false,
  error,
  onRetry,
  empty = false,
  emptyState,
  emptyTitle,
  filtered = false,
  onClearFilters,
  loadingLabel,
  labels: labelOverrides,
  frame = false,
  children,
}: ListStateProps) {
  const l = useLabels('listState', labelOverrides, { loading: loadingLabel })
  const list = frame === true ? <div className="overflow-hidden rounded-card border border-border">{children}</div> : children
  if (keepContent && !empty && !error) {
    // The same wrapper with and without `loading`: a different one would remount the list and lose its focus and scroll.
    return (
      <div aria-busy={loading || undefined} className={cn('transition-opacity duration-(--t1-duration) motion-reduce:transition-none', loading && 'opacity-60')}>
        {loading && (
          <span role="status" className="sr-only">
            {l.loading}
          </span>
        )}
        {list}
      </div>
    )
  }
  if (loading) {
    return loadingState !== undefined ? (
      <div aria-busy="true">
        <span role="status" className="sr-only">
          {l.loading}
        </span>
        {loadingState}
      </div>
    ) : (
      <div className="flex justify-center py-12">
        <Spinner label={l.loading} />
      </div>
    )
  }
  if (error) {
    return <LoadError message={typeof error === 'boolean' ? undefined : error} onRetry={onRetry} />
  }
  if (empty) {
    const content = emptyState !== undefined ? emptyState : (
      <EmptyState
        // Keyed: the title swaps when `filtered` changes, and a translated page needs a new element for it.
        key={filtered ? 'filtered' : 'all'}
        title={emptyTitle ?? (filtered ? l.filteredEmptyTitle : l.emptyTitle)}
        action={
          filtered &&
          onClearFilters && (
            <Button variant="link" size="sm" onClick={onClearFilters} className="relative after:absolute after:-inset-3">
              {l.clearFilters}
            </Button>
          )
        }
      />
    )
    return frame ? <div className="rounded-card border border-dashed border-border">{content}</div> : <>{content}</>
  }
  return <>{list}</>
}

export interface SelectionBarProps {
  /** Selected item count; the bar renders nothing at 0. */
  count: number
  onClear: () => void
  /**
   * Sticky (default): sits centred below the list and pins to the bottom of the viewport while
   * the list runs past it, so it stays reachable and never covers rows. `false` renders it plainly inline.
   */
  floating?: boolean
  labels?: LabelsOf<'listState'>
  /** Position or offset overrides, e.g. `bottom-20 sm:bottom-6` above a mobile bottom nav. */
  className?: string
  /** Bulk actions for the selection. */
  children?: ReactNode
}

/** "N selected" bar with bulk actions and Clear, shown while a list has a selection. */
export function SelectionBar({ count, onClear, floating = true, labels, className, children }: SelectionBarProps) {
  const t = useLabels('listState', labels)
  if (count === 0) return null
  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-3 rounded-card border border-accent/40 bg-surface-2 px-4 py-2.5 text-sm',
        floating &&
          'sticky bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-(--t1-z-bar) mx-auto w-fit max-w-full justify-center shadow-overlay',
        className,
      )}
    >
      <span aria-live="polite" className="font-medium text-fg-strong tabular-nums">
        {t.selected(count)}
      </span>
      {children}
      <button
        type="button"
        onClick={onClear}
        className="cursor-pointer rounded-chip text-fg-muted underline hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-focus"
      >
        {t.clear}
      </button>
    </div>
  )
}
