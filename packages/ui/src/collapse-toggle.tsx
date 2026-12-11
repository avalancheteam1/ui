'use client'

import { ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'
import { useLabels } from './labels'
import { Button, type ButtonProps } from './button'
import { cn } from './utils'

export interface CollapseToggleProps extends Omit<ButtonProps, 'onClick' | 'children'> {
  expanded: boolean
  /** Items hidden while collapsed, shown in the "more" label. */
  hiddenCount: number
  onToggle: () => void
  labels?: Partial<{ more: (n: number) => string; less: string }>
}

/** "Show N more" / "Show less" button for a truncated list. Pair with `useCollapsedList`; pass `aria-controls` with the list's id. */
export function CollapseToggle({ expanded, hiddenCount, onToggle, labels: labelsProp, className, ...props }: CollapseToggleProps) {
  const labels = useLabels('collapseToggle', labelsProp)
  const Icon = expanded ? ChevronUp : ChevronDown
  return (
    <Button
      variant="ghost"
      size="sm"
      aria-expanded={expanded}
      {...props}
      onClick={onToggle}
      className={cn('text-fg-muted hover:text-fg-strong', className)}
    >
      {expanded ? labels.less : labels.more(hiddenCount)}
      <Icon aria-hidden="true" />
    </Button>
  )
}

/** Show the first `collapsedCount` items until expanded. Render the toggle only when `canToggle`. */
export function useCollapsedList<T>(items: readonly T[], collapsedCount: number) {
  const [expanded, setExpanded] = useState(false)
  return {
    expanded,
    canToggle: items.length > collapsedCount,
    visible: expanded ? items : items.slice(0, collapsedCount),
    hiddenCount: Math.max(0, items.length - collapsedCount),
    toggle: () => setExpanded((v) => !v),
  }
}
