'use client'

import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useLabels, type LabelsOf } from './labels'
import { Tooltip } from './tooltip'
import { cn } from './utils'

const tones = {
  accent: 'border-accent bg-accent-soft',
  info: 'border-tone-info bg-tone-info-soft',
  success: 'border-tone-success bg-tone-success-soft',
  warning: 'border-tone-warning bg-tone-warning-soft',
  danger: 'border-tone-danger bg-tone-danger-soft',
  'cat-1': 'border-tone-cat-1 bg-tone-cat-1-soft',
  'cat-2': 'border-tone-cat-2 bg-tone-cat-2-soft',
  'cat-3': 'border-tone-cat-3 bg-tone-cat-3-soft',
  'cat-4': 'border-tone-cat-4 bg-tone-cat-4-soft',
  'cat-5': 'border-tone-cat-5 bg-tone-cat-5-soft',
  'cat-6': 'border-tone-cat-6 bg-tone-cat-6-soft',
  'cat-7': 'border-tone-cat-7 bg-tone-cat-7-soft',
  'cat-8': 'border-tone-cat-8 bg-tone-cat-8-soft',
}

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
  /** Tints the chip. Default: the neutral surface. */
  tone?: keyof typeof tones
  /** Visual before the text, e.g. an `Avatar size="xs"` for a member chip. */
  leading?: ReactNode
  className?: string
}

/** Chip with a remove button, e.g. a selected value in a multi-select. The remove click does not propagate. */
export function RemovableChip({ children, onRemove, removeLabel, labels: labelOverrides, disabled = false, tone, leading, className }: RemovableChipProps) {
  const l = useLabels('removableChip', labelOverrides, { remove: removeLabel })
  const label = removeLabel ?? (typeof children === 'string' ? l.removeItem(children) : l.remove)
  return (
    <span
      className={cn(
        'inline-flex h-control-sm max-w-full items-center gap-1 rounded-pill border pe-1 text-sm',
        leading ? 'ps-1' : 'ps-3',
        !tone && 'bg-surface-2',
        tone && tones[tone],
        // No opacity for disabled: it drops text below AA contrast; muted colours keep it readable.
        disabled ? 'text-fg-muted' : 'text-fg-strong',
        !tone && (disabled ? 'border-border' : 'border-border-strong'),
        className,
      )}
    >
      {leading && <span aria-hidden="true" className="flex shrink-0 items-center">{leading}</span>}
      <span className={cn('truncate', leading && 'ps-1')}>{children}</span>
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
