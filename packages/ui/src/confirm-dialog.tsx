'use client'

import { AlertDialog } from '@base-ui/react/alert-dialog'
import { useState, type ReactElement, type ReactNode } from 'react'
import { Button } from './button'
import { DialogPanel } from './dialog'
import { useControlled } from './internal/use-controlled'
import { useLabels, type LabelsOf } from './labels'
import { ModalFooter } from './modal-footer'

export interface ConfirmDialogProps {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'confirmDialog'>
  /** Required: the question, e.g. "Delete this item?". */
  title: ReactNode
  description?: ReactNode
  /** Block content between the question and the buttons (a `Banner`, a list of what will be removed). `description` is for one line of text. */
  children?: ReactNode
  /** Element that opens the dialog. Omit when controlling `open` yourself. */
  trigger?: ReactElement
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Runs on confirm. The dialog closes afterwards, or once the returned promise resolves. If it rejects the dialog stays open (handle it in `onError`; without one the error is rethrown). */
  onConfirm: () => void | Promise<unknown>
  /** Error line above the buttons (`role="alert"`), e.g. set from `onError`. */
  error?: ReactNode
  /** Called with the error when `onConfirm` rejects. Without it the dialog shows the error's message itself. */
  onError?: (error: unknown) => void
  /** Runs when dismissed with the cancel button, Escape or the close button. */
  onCancel?: () => void
  /**
   * @deprecated Use `labels.confirm`.
   */
  confirmLabel?: string
  /**
   * @deprecated Use `labels.cancel`.
   */
  cancelLabel?: string
  /** Confirm button style: `danger` destructive, `success`, `warning`. */
  tone?: 'default' | 'danger' | 'success' | 'warning'
  /** Confirm button shows a spinner; the dialog cannot be dismissed meanwhile. Also on automatically while an async `onConfirm` runs. */
  loading?: boolean
  /** @deprecated Use `labels.close`. */
  closeLabel?: string
}

/** Confirmation prompt (`role="alertdialog"`) with confirm and cancel buttons. */
export function ConfirmDialog({
  title,
  description,
  children,
  trigger,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  onConfirm,
  error,
  onError,
  onCancel,
  confirmLabel,
  cancelLabel,
  labels: labelOverrides,
  tone = 'default',
  loading = false,
  closeLabel,
}: ConfirmDialogProps) {
  const l = useLabels('confirmDialog', labelOverrides, { confirm: confirmLabel, cancel: cancelLabel, close: closeLabel })
  const [open, setOpen] = useControlled(openProp, defaultOpen, onOpenChange)
  const [pending, setPending] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    setFailure(null)
  }
  const busy = loading || pending
  const shownError = error || failure

  function change(next: boolean) {
    if (busy && !next) return
    if (!next) onCancel?.()
    setOpen(next)
  }

  async function confirm() {
    if (busy) return
    setPending(true)
    setFailure(null)
    try {
      await onConfirm()
    } catch (e) {
      if (!onError) {
        setFailure(e instanceof Error && e.message ? e.message : l.error)
        // Rethrow so the failure still reaches error tracking.
        throw e
      }
      onError(e)
      return
    } finally {
      setPending(false)
    }
    setOpen(false)
  }

  return (
    <AlertDialog.Root open={open} onOpenChange={change}>
      {trigger && <AlertDialog.Trigger render={trigger} />}
      <DialogPanel title={title} description={description} labels={{ close: l.close }}>
        {children}
        {/* Keyed so a new message replaces the element instead of writing into a translated text node. */}
        <ModalFooter error={shownError && <span key={typeof shownError === 'string' ? shownError : undefined}>{shownError}</span>}>
          <AlertDialog.Close render={<Button variant="secondary" disabled={busy} />}>{l.cancel}</AlertDialog.Close>
          <Button variant={tone === 'default' ? 'primary' : tone} loading={busy} onClick={confirm}>
            {l.confirm}
          </Button>
        </ModalFooter>
      </DialogPanel>
    </AlertDialog.Root>
  )
}
