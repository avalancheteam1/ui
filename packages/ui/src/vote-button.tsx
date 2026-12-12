'use client'

import { ChevronUp } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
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
  /** `md` is taller, for a vote column next to a title. Default `sm`. */
  size?: 'sm' | 'md'
  /** Replaces the chevron, e.g. a heart or a thumb. Decorative. */
  icon?: ReactNode
}

/** Upvote pill with a count. A toggle button (`aria-pressed`); optimistic updates are up to the app. */
export function VoteButton({ count, voted, onToggle, label: labelProp, size = 'sm', icon, labels: labelOverrides, className, ...props }: VoteButtonProps) {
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
        'inline-flex cursor-pointer items-center gap-1 rounded-pill border text-sm font-semibold transition-colors duration-(--t1-duration) ease-t1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50',
        size === 'md' ? 'h-control-md px-4' : 'h-control-sm px-3',
        voted ? 'border-accent bg-accent text-accent-fg' : 'border-border-strong bg-surface-subtle text-fg-strong hover:bg-surface-hover',
        className,
      )}
    >
      {icon ? <span aria-hidden="true" className="flex shrink-0 [&_svg]:size-4">{icon}</span> : <ChevronUp aria-hidden="true" className="size-4" />}
      <span className="tabular-nums">{count}</span>
    </button>
  )
}
