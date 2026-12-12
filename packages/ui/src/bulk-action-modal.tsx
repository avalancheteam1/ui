'use client'

import { useState, type ReactElement, type ReactNode } from 'react'
import { Dialog } from './dialog'
import { useControlled } from './internal/use-controlled'
import { useLabels } from './labels'
import { ModalFooter } from './modal-footer'

export interface BulkActionModalLabels {
  /** Line above the content. Default: "Applies to **N** selected {noun}(s)." */
  summary: (count: number, noun: string) => ReactNode
  apply: ReactNode
  cancel: ReactNode
  /** Shown when `onApply` rejects. */
  error: ReactNode
  /** Accessible name of the dialog's close button. */
  close: string
}

export interface BulkActionModalProps {
  title: ReactNode
  /** Number of selected rows, e.g. `selected.length` from DataTable's `selectionActions`. */
  count: number
  /** Singular noun of the rows, e.g. `link` gives "3 selected links". Default `item`. */
  noun?: string
  /** Runs on Apply. The modal closes afterwards, or once the returned promise resolves; if it rejects it stays open and shows `labels.error`. */
  onApply: () => void | Promise<unknown>
  /** Called with the error when `onApply` rejects. */
  onError?: (error: unknown) => void
  /** Element that opens the modal. Omit when controlling `open` yourself. */
  trigger?: ReactElement
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Spinner on Apply, cannot be dismissed. Also on automatically while an async `onApply` runs. */
  loading?: boolean
  /** Your own error line (e.g. validation), shown instead of the built-in one. */
  error?: ReactNode
  applyDisabled?: boolean
  /** `danger` styles Apply as destructive. */
  tone?: 'default' | 'danger'
  labels?: Partial<BulkActionModalLabels>
  /** @deprecated Use `labels.close`. */
  closeLabel?: string
  /** The bulk-edit field(s). */
  children?: ReactNode
}

/** "Applies to N selected X" dialog around a bulk-edit field, with Cancel and Apply. */
export function BulkActionModal({
  title,
  count,
  noun,
  onApply,
  onError,
  trigger,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  loading = false,
  error,
  applyDisabled,
  tone,
  labels: labelOverrides,
  closeLabel,
  children,
}: BulkActionModalProps) {
  const labels = useLabels('bulkActionModal', labelOverrides as never, { close: closeLabel } as never) // ReactNode overrides render fine; defaults are strings
  const [open, setOpenState] = useControlled(openProp, defaultOpen, onOpenChange)
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)
  const busy = loading || pending

  function setOpen(next: boolean) {
    setFailed(false)
    setOpenState(next)
  }

  function change(next: boolean) {
    if (next || !busy) setOpen(next)
  }

  async function apply() {
    if (busy) return
    setFailed(false)
    setPending(true)
    try {
      await onApply()
    } catch (err) {
      setFailed(true)
      onError?.(err)
      return
    } finally {
      setPending(false)
    }
    setOpen(false)
  }

  return (
    <Dialog trigger={trigger} open={open} onOpenChange={change} title={title} size="sm" labels={{ close: labels.close }}>
      <p className="text-sm text-fg-muted">{labels.summary(count, noun ?? labels.noun)}</p>
      {children}
      <ModalFooter
        onCancel={() => change(false)}
        cancelLabel={labels.cancel}
        confirmLabel={labels.apply}
        onConfirm={apply}
        loading={busy}
        confirmDisabled={applyDisabled}
        tone={tone}
        error={error ?? (failed ? labels.error : undefined)}
      />
    </Dialog>
  )
}
