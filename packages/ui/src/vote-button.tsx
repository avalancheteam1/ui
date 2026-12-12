'use client'

import { ChevronUp } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from './utils'
import { useLabels, type LabelsOf } from './labels'

export interface VoteButtonProps extends Omit<ComponentProps<'button'>, 'onClick' | 'children'> {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'voteButton'>
  count: number
  voted: boolean
  onToggle: () => void
  /** Accessible name, e.g. "Upvote". Default "Upvote". */
  label?: string
}

/** Upvote pill with a count. A toggle button (`aria-pressed`); optimistic updates are up to the app. */
export function VoteButton({ count, voted, onToggle, label: labelProp, labels: labelOverrides, className, ...props }: VoteButtonProps) {
  const label = useLabels('voteButton', labelOverrides, { upvote: labelProp }).upvote
  return (
    <button
      type="button"
      {...props}
      aria-pressed={voted}
      // "Upvote 12": the label plus the visible count, so speech input matches what is on screen.
      aria-label={`${label} ${count}`}
      onClick={onToggle}
      className={cn(
        'inline-flex h-control-sm cursor-pointer items-center gap-1 rounded-pill border px-3 text-sm font-semibold transition-colors duration-(--t1-duration) ease-t1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50',
        voted ? 'border-accent bg-accent text-accent-fg' : 'border-border-strong bg-surface-subtle text-fg-strong hover:bg-surface-hover',
        className,
      )}
    >
      <ChevronUp aria-hidden="true" className="size-4" />
      <span className="tabular-nums">{count}</span>
    </button>
  )
}
