'use client'

import { Pencil, Trash2 } from 'lucide-react'
import { useState, type ComponentProps } from 'react'
import { ConfirmDialog } from './confirm-dialog'
import { IconButton } from './icon-button'
import { useLabels, type LabelsOf } from './labels'
import { cn } from './utils'

export interface RowActionsProps extends ComponentProps<'div'> {
  /** Name of the row's item, used in the accessible names ("Edit Ada Lovelace") and the confirm dialog. */
  name: string
  /** Renders the Edit button. */
  onEdit?: () => void
  /** Renders the Delete button. May return a promise: the button (or the confirm dialog) shows a pending state, a rejection shows an announced error. */
  onDelete?: () => void | Promise<unknown>
  /** Ask in a ConfirmDialog before calling `onDelete`. */
  confirmDelete?: boolean
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'rowActions'>
}

// 44px on touch screens; extending the hit area instead would make Edit and Delete overlap.
const touch = 'pointer-coarse:size-11'

/** Right-aligned Edit and Delete icon buttons for a table row, with optional built-in delete confirmation. `children` are extra actions placed before them. */
export function RowActions({ name, onEdit, onDelete, confirmDelete = false, labels, className, children, ...props }: RowActionsProps) {
  const l = useLabels('rowActions', labels)
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)
  const error = failed && (
    <span role="alert" className="block text-sm text-tone-danger">
      {l.deleteError(name)}
    </span>
  )

  async function remove() {
    if (pending || !onDelete) return
    setFailed(false)
    setPending(true)
    try {
      await onDelete()
    } catch {
      setFailed(true)
    } finally {
      setPending(false)
    }
  }

  return (
    <div
      {...props}
      // DataTable: a click anywhere in the cluster (gaps, error text) is not a click on the row.
      data-no-row-click=""
      className={cn('flex flex-wrap items-center justify-end gap-1', className)}
    >
      {/* One line, however narrow the cell; only the error wraps below. */}
      <div className="flex shrink-0 items-center gap-1 pointer-coarse:gap-2">
        {children}
        {onEdit && (
          <IconButton variant="ghost" size="xs" className={touch} aria-label={l.edit(name)} onClick={onEdit}>
            <Pencil aria-hidden="true" />
          </IconButton>
        )}
        {onDelete && (
          <IconButton
            variant="ghost"
            size="xs"
            className={touch}
            tone="danger"
            aria-label={l.delete(name)}
            loading={pending}
            onClick={() => {
              if (!confirmDelete) return void remove()
              setFailed(false)
              setOpen(true)
            }}
          >
            <Trash2 aria-hidden="true" />
          </IconButton>
        )}
      </div>
      {onDelete && confirmDelete ? (
        <ConfirmDialog
          open={open}
          onOpenChange={setOpen}
          tone="danger"
          title={l.confirmTitle(name)}
          description={
            <>
              <span className="block">{l.confirmDescription(name)}</span>
              {error}
            </>
          }
          labels={{ confirm: l.confirm }}
          onConfirm={onDelete}
          onError={() => setFailed(true)}
        />
      ) : (
        error
      )}
    </div>
  )
}
