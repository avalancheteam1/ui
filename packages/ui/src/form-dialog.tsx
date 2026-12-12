'use client'

import { useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from 'react'
import { Button } from './button'
import { Dialog, DialogClose, type DialogSize } from './dialog'
import { Form, FormSubmit, type FormValues, type StandardSchema } from './form'
import { useControlled } from './internal/use-controlled'
import { useLabels, type LabelsOf } from './labels'
import { ModalFooter } from './modal-footer'
import { cn } from './utils'

export interface FormDialogProps<T = FormValues> {
  /** Visible heading that names the dialog. */
  title: ReactNode
  description?: ReactNode
  /** Element that opens the dialog, e.g. `<Button>New project</Button>`. Omit when controlling `open` yourself. */
  trigger?: ReactElement
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Standard Schema (zod, valibot, arktype); issues land on the `<Field name>` they belong to. */
  schema?: StandardSchema<T>
  /** Receives the (validated) values. The dialog closes once it returns or its promise resolves; on a rejection it stays open, keeps the input and shows the error. */
  onSubmit: (values: T) => void | Promise<unknown>
  /** Server-side errors by field name, as on `Form`. */
  errors?: Record<string, ReactNode>
  /** Confirm button style: `danger` for a destructive form dialog (Reject, Decline). Default `default`. */
  submitTone?: 'default' | 'danger' | 'success' | 'warning'
  /** Disables the confirm button, e.g. until a required choice is made. */
  submitDisabled?: boolean
  /** Marks the dialog dirty from outside (a picker that fires no `input` event), so closing asks to discard. Only adds to the form's own tracking. */
  dirty?: boolean
  /** Max width, as on Dialog. */
  size?: DialogSize
  /** Per-instance strings (`submit`, `cancel`, `error`; `close` and `discard*` go to the Dialog). */
  labels?: LabelsOf<'formDialog'>
  /** Class of the `<form>` inside the dialog. */
  className?: string
  /** The fields: `<Field name>` with library controls. */
  children?: ReactNode
}

/** Dialog around one form: submits, shows errors and closes only on success. Closing with unsaved input asks to discard it. */
export function FormDialog<T = FormValues>({
  title,
  description,
  trigger,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  schema,
  onSubmit,
  errors,
  submitTone = 'default',
  submitDisabled,
  dirty: dirtyProp = false,
  size,
  labels: labelOverrides,
  className,
  children,
}: FormDialogProps<T>) {
  const l = useLabels('formDialog', labelOverrides)
  const [open, setOpen] = useControlled(openProp, defaultOpen, onOpenChange)
  // Async validation can finish after this opening has closed, including during the exit animation.
  const [session, setSession] = useState({ open })
  const active = useRef<typeof session | null>(null)
  const edits = useRef(0)
  useLayoutEffect(() => {
    active.current = session.open ? session : null
    return () => { active.current = null }
  }, [session])
  const [dirty, setDirty] = useState(false)
  const [pending, setPending] = useState(false)
  // A failed submit keeps its message and whether there was unsaved input (Form marks itself clean once onSubmit settles).
  const [failure, setFailure] = useState<{ message: ReactNode; dirty: boolean } | null>(null)

  // Every opening starts clean: the Form remounts with the popup, this state is reset here.
  if (open !== session.open) {
    setSession({ open })
    if (open) {
      setPending(false)
      setDirty(false)
      setFailure(null)
    }
  }

  async function submit(values: T) {
    if (active.current !== session) return
    const submittedEdits = edits.current
    setPending(true)
    setFailure(null)
    try {
      await onSubmit(values)
    } catch (e) {
      if (active.current === session) setFailure({ message: e instanceof Error && e.message ? e.message : l.error, dirty })
      return
    } finally {
      if (active.current === session) setPending(false)
    }
    if (active.current !== session || edits.current !== submittedEdits) return
    setDirty(false)
    // Straight to the state setter: a successful save never asks to discard.
    setOpen(false)
  }

  return (
    <Dialog
      trigger={trigger}
      title={title}
      description={description}
      size={size}
      open={open}
      // Closing is blocked while the submit is pending.
      onOpenChange={(next) => {
        if (!next && pending) return
        setOpen(next)
      }}
      dirty={!pending && (dirty || dirtyProp || !!failure?.dirty)}
      labels={{ close: l.close, discardTitle: l.discardTitle, discardDescription: l.discardDescription, discardConfirm: l.discardConfirm, discardCancel: l.discardCancel }}
    >
      <Form<T>
        schema={schema}
        errors={errors}
        onSubmit={submit}
        onDirtyChange={(next) => {
          if (active.current !== session) return
          if (next) edits.current++
          setDirty(next)
        }}
        className={cn('flex flex-col gap-4', className)}
      >
        {children}
        {/* Keyed so a new message replaces the element instead of writing into a translated text node. */}
        <ModalFooter error={failure && <span key={String(failure.message)}>{failure.message}</span>}>
          <DialogClose render={<Button variant="secondary" disabled={pending} />}>{l.cancel}</DialogClose>
          <FormSubmit loading={pending} disabled={submitDisabled} variant={submitTone === 'default' ? 'primary' : submitTone}>
            {l.submit}
          </FormSubmit>
        </ModalFooter>
      </Form>
    </Dialog>
  )
}
