'use client'

import { createContext, use, useEffect, useRef, useState, type ComponentProps, type FormEvent, type ReactNode } from 'react'
import { Button, type ButtonProps } from './button'
import { useLabels, type LabelsOf } from './labels'
import { FieldErrorsContext, FormEditContext } from './field'

// Readonly, as Standard Schema declares it: zod's and valibot's results are assignable without a cast.
type Issue = { readonly message: string; readonly path?: readonly (PropertyKey | { readonly key: PropertyKey })[] }
type Result<T> = { readonly value: T; readonly issues?: undefined } | { readonly issues: readonly Issue[] }
/** Standard Schema v1 (zod, valibot, arktype), typed inline so no schema library is imported. */
export interface StandardSchema<T = unknown> {
  '~standard': { validate(value: unknown): Result<T> | Promise<Result<T>> }
}

export type FormValues = Record<string, FormDataEntryValue | FormDataEntryValue[]>

const SubmittingContext = createContext(false)

/** Warns before the page unloads while `dirty`. */
export function useUnsavedChangesWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return
    const handler = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [dirty])
}

export interface FormProps<T = FormValues> extends Omit<ComponentProps<'form'>, 'onSubmit'> {
  labels?: LabelsOf<'form'>
  schema?: StandardSchema<T>
  /**
   * Receives the (validated) values, typed by the schema's output. May return a promise; the form is submitting until it settles.
   * `event.currentTarget` is `null` once the handler has awaited anything, so the form element comes as the third argument.
   */
  onSubmit: (values: T, event: FormEvent<HTMLFormElement>, form: HTMLFormElement) => unknown
  /** Server-side errors by field name, merged over validation errors. */
  errors?: Record<string, ReactNode>
  warnOnUnsavedChanges?: boolean
  /**
   * Marks the form dirty from outside, for your own controls that do not fire `input` events. Combined with the
   * form's own tracking: it only adds, it never clears. The library's controls and those wired with `FieldValue` need no help.
   */
  dirty?: boolean
  onDirtyChange?: (dirty: boolean) => void
}

function readValues(form: HTMLFormElement): FormValues {
  const values: FormValues = {}
  for (const [k, v] of new FormData(form)) {
    const prev = values[k]
    values[k] = prev === undefined ? v : Array.isArray(prev) ? [...prev, v] : [prev, v]
  }
  return values
}

/**
 * True for an event that is not an edit of this form. React bubbles events through portals, so a nested dialog's own
 * <form> and the search box of an open picker arrive here too.
 */
function isForeign(event: { target: EventTarget; currentTarget: HTMLFormElement }): boolean {
  const target = event.target as HTMLElement
  const owner = target.closest('form')
  return owner ? owner !== event.currentTarget : target.matches('[role="combobox"], [type="search"]')
}

/** Path segments of an issue as strings (`['links', '0', 'url']`). */
function pathOf(issue: Issue): string[] {
  return (issue.path ?? []).map((seg) => String(typeof seg === 'object' ? seg.key : seg))
}

/** `<form noValidate>` that validates with a Standard Schema, feeds errors to `<Field name>` and tracks submitting and dirty state. */
export function Form<T = FormValues>({ schema, labels, onSubmit, errors: serverErrors, warnOnUnsavedChanges, dirty: dirtyProp, onDirtyChange, children, ...props }: FormProps<T>) {
  const t = useLabels('form', labels)
  const [messages, setMessages] = useState<string[]>([])
  const revision = useRef(0)
  const [issues, setIssues] = useState<Record<string, ReactNode>>({})
  const [submitting, setSubmitting] = useState(false)
  const [dirty, setDirty] = useState(false)
  const markDirty = (d: boolean) => {
    if (d) revision.current++
    setDirty(d)
    onDirtyChange?.(d)
  }
  const markEdited = (name?: string) => {
    markDirty(true)
    if (name && name in issues) setIssues(({ [name]: _, ...rest }) => rest)
  }
  useUnsavedChangesWarning(!!warnOnUnsavedChanges && (dirty || !!dirtyProp))

  const busy = useRef(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // A nested dialog's own <form> bubbles its submit through the React tree (portals): only this form's own submit counts.
    if (event.target !== event.currentTarget) return
    event.preventDefault()
    // A second submit (Enter, double click) while validation or onSubmit is pending is ignored.
    if (busy.current) return
    busy.current = true
    setMessages([])
    setSubmitting(true)
    try {
      await submit(event)
    } catch (error) {
      setMessages([error instanceof Error && error.message ? error.message : t.error])
    } finally {
      setSubmitting(false)
      busy.current = false
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    const submittedRevision = revision.current
    const form = event.currentTarget
    let values: unknown = readValues(form)
    if (schema) {
      const result = await schema['~standard'].validate(values)
      // Discard validation for a value snapshot the user has since edited.
      if (revision.current !== submittedRevision) return
      // valibot's success result carries `issues: undefined`, so test the value, not the key.
      if (result.issues) {
        const next: Record<string, ReactNode> = {}
        const general: string[] = []
        for (const issue of result.issues) {
          const path = pathOf(issue)
          if (!path.length) general.push(issue.message)
          else {
            // The full path (`links.0.url`) for a Field with that name, the first segment (`links`) for one that groups the rest.
            const full = path.join('.')
            if (!(full in next)) next[full] = issue.message
            if (!(path[0]! in next)) next[path[0]!] = issue.message
          }
        }
        setMessages(general)
        setIssues(next)
        // Wait for the errors to render (aria-invalid), then focus the first invalid control.
        requestAnimationFrame(() => {
          const el = form.querySelector<HTMLElement>('[aria-invalid="true"]')
          // Group controls mark a non-focusable container: focus the first focusable inside it.
          const target = el?.matches('input,select,textarea,button,[tabindex]') ? el : el?.querySelector<HTMLElement>('input:not([type=hidden]),select,textarea,button,[tabindex]:not([tabindex="-1"])') ?? el
          target?.focus()
        })
        return
      }
      values = result.value
    }
    setIssues({})
    await onSubmit(values as T, event, form)
    if (revision.current === submittedRevision) markDirty(false)
  }

  const merged = { ...issues, ...serverErrors }
  return (
    <FieldErrorsContext value={Object.keys(merged).length ? merged : null}>
      <SubmittingContext value={submitting}>
        <form
          {...props}
          noValidate
          onReset={(e) => {
            props.onReset?.(e)
            if (e.defaultPrevented || isForeign(e)) return
            setMessages([])
            setIssues({})
            markDirty(false)
          }}
          onSubmit={handleSubmit}
          onInput={(e) => {
            props.onInput?.(e)
            if (!isForeign(e)) markEdited((e.target as HTMLInputElement).name)
          }}
          onChange={(e) => {
            props.onChange?.(e)
            if (!isForeign(e)) markDirty(true)
          }}
        >
          <FormEditContext value={markEdited}>{children}</FormEditContext>
          {messages.length > 0 && (
            <div role="alert" className="text-sm text-tone-danger">
              {messages.map((message, i) => <p key={`${i}-${message}`}>{message}</p>)}
            </div>
          )}
        </form>
      </SubmittingContext>
    </FieldErrorsContext>
  )
}

/** Submit button of a Form: shows `loading` while `onSubmit` is pending. */
export function FormSubmit(props: Omit<ButtonProps, 'type'>) {
  return <Button {...props} type="submit" loading={props.loading || use(SubmittingContext)} />
}
