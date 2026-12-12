'use client'

import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useLabels, type LabelsOf } from './labels'
import { Tooltip } from './tooltip'
import { cn } from './utils'

export interface RemovableChipProps {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'removableChip'>
  children: ReactNode
  onRemove?: () => void
  /**
   * Accessible name of the remove button. Default: `Remove <children>` for text chips, else `Remove`.
   * @deprecated Use `labels.removeItem` (text chips) and `labels.remove` (other children).
   */
  removeLabel?: string
  disabled?: boolean
  className?: string
}

/** Chip with a remove button, e.g. a selected value in a multi-select. The remove click does not propagate. */
export function RemovableChip({ children, onRemove, removeLabel, labels: labelOverrides, disabled = false, className }: RemovableChipProps) {
  const l = useLabels('removableChip', labelOverrides, { remove: removeLabel })
  const label = removeLabel ?? (typeof children === 'string' ? l.removeItem(children) : l.remove)
  return (
    <span
      className={cn(
        'inline-flex h-control-sm max-w-full items-center gap-1 rounded-pill border bg-surface-2 pe-1 ps-3 text-sm',
        // No opacity for disabled: it drops text below AA contrast; muted colours keep it readable.
        disabled ? 'border-border text-fg-muted' : 'border-border-strong text-fg-strong',
        className,
      )}
    >
      <span className="truncate">{children}</span>
      <Tooltip content={label}>
        <button
          type="button"
          aria-label={label}
          disabled={disabled}
          // Safe inside clickable rows and triggers: removing must not also activate the parent.
          onClick={(event) => {
            event.stopPropagation()
            onRemove?.()
          }}
          className="relative inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-pill text-fg-muted transition-colors duration-(--t1-duration) ease-t1 hover:bg-surface-hover hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed after:absolute after:-inset-2 after:content-['']"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </Tooltip>
    </span>
  )
}
