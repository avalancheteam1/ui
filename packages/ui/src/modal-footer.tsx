'use client'

import { createContext, use, type ComponentProps, type ReactNode } from 'react'
import { Button } from './button'
import { useLabels, type LabelsOf } from './labels'
import { cn } from './utils'

/**
 * Provided by `Dialog`: asks it to close through its `dirty` guard and then runs the callback. A Cancel button in a
 * `ModalFooter` uses it so that a dirty dialog asks to discard instead of closing at once.
 */
export const DialogCloseRequest = createContext<((afterClose?: () => void) => void) | null>(null)

export interface ModalFooterProps extends ComponentProps<'div'> {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'modalFooter'>
  /** Error line above the actions (`role="alert"`), e.g. a failed save. */
  error?: ReactNode
  /** Top border between the body and the actions. */
  bordered?: boolean
  /** Renders a Cancel button that calls this. */
  onCancel?: () => void
  cancelLabel?: ReactNode
  /** Renders the confirm button. Without `onConfirm` it is `type="submit"` and submits the surrounding form. */
  confirmLabel?: ReactNode
  onConfirm?: () => void
  /** Confirm button style: `danger` destructive, `success`, `warning`. */
  tone?: 'default' | 'danger' | 'success' | 'warning'
  /** Spinner on confirm, Cancel disabled. */
  loading?: boolean
  confirmDisabled?: boolean
  /** A secondary action on the inline start side, e.g. a Delete button; Cancel and confirm stay on the end side. Stacks last on mobile. */
  start?: ReactNode
}

/**
 * Action row for dialogs and drawers: right-aligned on wide screens, stacked full-width on mobile (primary action first on top).
 * Pass buttons as children, or `confirmLabel` / `onCancel` for the standard Cancel + confirm pair (children then sit left of Cancel).
 */
export function ModalFooter({
  error,
  bordered = false,
  onCancel,
  cancelLabel,
  labels: labelOverrides,
  confirmLabel,
  onConfirm,
  tone = 'default',
  loading = false,
  confirmDisabled,
  start,
  className,
  children,
  ...props
}: ModalFooterProps) {
  const l = useLabels('modalFooter', labelOverrides)
  const requestClose = use(DialogCloseRequest)
  return (
    <>
      {error && (
        <p role="alert" className="text-sm text-tone-danger">
          {error}
        </p>
      )}
      <div
        {...props}
        className={cn('mt-2 flex flex-col-reverse in-data-modal-body:sticky in-data-modal-body:bottom-0 in-data-modal-body:bg-surface gap-2 sm:flex-row sm:justify-end', bordered && 'border-t border-border pt-4', className)}
      >
        {start && <div className="flex flex-col gap-2 sm:me-auto sm:flex-row sm:items-center">{start}</div>}
        {children}
        {onCancel && (
          <Button variant="secondary" onClick={requestClose ? () => requestClose(onCancel) : onCancel} disabled={loading}>
            {cancelLabel ?? l.cancel}
          </Button>
        )}
        {confirmLabel !== undefined && (
          <Button
            type={onConfirm ? 'button' : 'submit'}
            variant={tone === 'default' ? 'primary' : tone}
            loading={loading}
            disabled={confirmDisabled}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        )}
      </div>
    </>
  )
}
