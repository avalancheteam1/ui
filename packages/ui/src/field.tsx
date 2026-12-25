'use client'

import { Info } from 'lucide-react'
import { createContext, use, useEffect, useId, useState, type ComponentProps, type ReactNode } from 'react'
import { warnOnce } from './internal/dev'
import { HiddenInput } from './internal/hidden-input'
import { useLabels, type LabelsOf } from './labels'
import { cn } from './utils'

interface FieldState {
  id: string
  describedBy?: string
  invalid: boolean
  required: boolean
  disabled: boolean
  labelId: string
  name?: string
  /** A control registers itself; returns the cleanup. Two at once share one id, which is a bug. */
  claim: () => () => void
}

const FieldContext = createContext<FieldState | null>(null)

/** Form-level errors by field name. A Field with a `name` and no own `error` shows `errors[name]`. Provided by Form. */
export const FieldErrorsContext = createContext<Record<string, ReactNode> | null>(null)

/** Tells the surrounding Form that the user edited a control: marks it dirty and clears the error of field `name`. Provided by Form, internal. */
export const FormEditContext = createContext<((name?: string) => void) | null>(null)

/**
 * Wraps a control's value callback so that a user's change counts as an edit of the surrounding Form, with or without a
 * `name`. For controls whose change fires no native `input` or `change` event. Call it above any `FieldReset`. Internal.
 */
export function useFormEdit<A extends unknown[]>(name: string | undefined, callback: ((...args: A) => void) | undefined): (...args: A) => void {
  const edited = use(FormEditContext)
  const field = use(FieldContext)
  return (...args) => {
    edited?.(name ?? field?.name)
    callback?.(...args)
  }
}

/** True inside a Field. Does not register as a control, so it never claims the Field's id. */
export function useInField(): boolean {
  return use(FieldContext) !== null
}

/**
 * Hides the surrounding Field from everything inside. Context crosses portals, so wrap the content of a
 * popover or dialog opened by a Field-wired widget in it: the controls inside keep their own names and ids.
 */
export function FieldReset({ children }: { children: ReactNode }) {
  return <FieldContext value={null}>{children}</FieldContext>
}

function useClaim(field: FieldState | null) {
  const claim = field?.claim
  useEffect(() => claim?.(), [claim])
}

/** Shared look of Input, Textarea and Select. */
/** Surface and edge of a Button-based trigger (filter pill, picker trigger) so it matches the Input and Select next to it. */
export const triggerSurface = 'border-input bg-surface-2'

export const controlClasses =
  'w-full rounded-control border border-input bg-surface-2 text-fg-strong placeholder:text-fg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-tone-danger'

type ControlProps = {
  id?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean | 'true' | 'false' | 'grammar' | 'spelling'
  required?: boolean
  disabled?: boolean
  name?: string
}

/**
 * For a control that takes a `<label for>`: merges the surrounding Field's wiring (id, aria-describedby,
 * aria-invalid, required, disabled, name) into the control's own props. Inside a Field its id wins, so the label
 * always points at the control. Outside a Field the props come back unchanged.
 */
export function useFieldControlProps<P extends ControlProps>(props: P): P {
  const field = use(FieldContext)
  useClaim(field)
  if (!field) return props
  return wireControl(field, props)
}

type GroupProps = ControlProps & { 'aria-label'?: string; 'aria-labelledby'?: string }

/**
 * For a widget that cannot take a `<label for>` (group, composite widget). Returns `[props, inField]`.
 * Inside a Field: `aria-labelledby` is the Field label (an own `aria-label` is dropped so the visible label is
 * the name), `aria-describedby` is merged, plus `aria-invalid`, `required`, `disabled`, `name` and the Field `id`
 * (put it on the single focusable trigger so clicking the label focuses it). Outside: `own` unchanged, `inField` false.
 */
export function useFieldGroupProps<P extends GroupProps>(own: P = {} as P): readonly [P & GroupProps, boolean] {
  const field = use(FieldContext)
  useClaim(field)
  if (!field) return [own, false] as const
  return [{ ...wireControl(field, own), 'aria-labelledby': field.labelId, 'aria-label': undefined }, true] as const
}

function wireControl<P extends ControlProps>(field: FieldState, props: P): P {
  return {
    ...props,
    id: field.id,
    name: props.name ?? field.name,
    'aria-describedby': [field.describedBy, props['aria-describedby']].filter(Boolean).join(' ') || undefined,
    'aria-invalid': props['aria-invalid'] ?? (field.invalid || undefined),
    required: props.required ?? (field.required || undefined),
    disabled: props.disabled ?? (field.disabled || undefined),
  }
}

/**
 * Submits the value of a custom control (a rich text editor, a map picker) under the Field's `name`, as a hidden input.
 * A change of `value` counts as an edit: the surrounding `Form` marks itself dirty and clears this field's error.
 * Wire the control itself with `useFieldGroupProps` (its `id` and `aria-labelledby`); the Field shows the error below it.
 */
export function FieldValue({ value, name }: { value: string | readonly string[] | null | undefined; name?: string }) {
  const field = use(FieldContext)
  return <HiddenInput name={name ?? field?.name} value={value} disabled={field?.disabled} />
}

/** Dev warning when a control renders outside a Field without a name. Callers pass `named`: has aria-label or aria-labelledby. */
export function useNameCheck(component: string, named: boolean) {
  const field = use(FieldContext)
  if (!field && !named) warnOnce(`name:${component}`, `${component} has no accessible name. Wrap it in <Field label="..."> or pass aria-label.`)
}

export interface FieldProps {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'field'>
  /** Visible label, always required so every control is labelled. */
  label: ReactNode
  description?: ReactNode
  /** Longer explanation behind an info button next to the label; shown on click. */
  hint?: ReactNode
  /**
   * Accessible name of the hint button. Default `More information`.
   * @deprecated Use `labels.hint`.
   */
  hintLabel?: string
  /** Keeps the label for assistive tech but hides it visually. */
  hideLabel?: boolean
  /** Shows a muted "optional" marker after the label. */
  optional?: boolean
  /** `horizontal`: label left, control right from the `sm` breakpoint. Default `vertical`. */
  orientation?: 'vertical' | 'horizontal'
  /** A small control at the end of the label row, e.g. a visibility `Select` (give it its own `aria-label`). It is not wired to the Field. */
  labelExtra?: ReactNode
  /** `before` puts the description between the label and the control (for a group of options: the text belongs under the legend, not after the last option). Default `after`. */
  descriptionPlacement?: 'before' | 'after'
  /** Passed to the control as `name`; also picks the error from `FieldErrorsContext`. */
  name?: string
  /** Error message. When set the control is marked `aria-invalid`. */
  error?: ReactNode
  required?: boolean
  disabled?: boolean
  className?: string
  /** One Input, Textarea or Select. */
  children: ReactNode
}

/**
 * The label Field renders, for a custom widget Field cannot wire (a chip group, a map).
 * Point `htmlFor` at the control, or use `id` and `aria-labelledby` on a group.
 */
export function FieldLabel({
  required = false,
  className,
  children,
  ...props
}: ComponentProps<'label'> & { required?: boolean }) {
  return (
    <label {...props} className={cn('text-sm font-medium text-fg-strong', className)}>
      {/* Own keyed element: page translation replaces bare text nodes, which breaks React's next update. */}
      {typeof children === 'string' ? <span key={children}>{children}</span> : children}
      {required && (
        <span aria-hidden="true" className="text-fg-accent">
          {' *'}
        </span>
      )}
    </label>
  )
}

/** The error message Field renders (`role="alert"`); give it an `id` and reference it from the widget's `aria-describedby`. */
export function FieldError({ className, ...props }: ComponentProps<'p'>) {
  return <p role="alert" {...props} className={cn('text-sm text-tone-danger', className)} />
}

/** Label, description and error wiring for one control. */
export function Field({
  label,
  description,
  hint,
  hintLabel,
  labels: labelOverrides,
  hideLabel = false,
  optional = false,
  orientation = 'vertical',
  labelExtra,
  descriptionPlacement = 'after',
  name,
  error: errorProp,
  required = false,
  disabled = false,
  className,
  children,
}: FieldProps) {
  const id = useId()
  const [hintOpen, setHintOpen] = useState(false)
  const labels = useLabels('field', labelOverrides, { hint: hintLabel })
  const errors = use(FieldErrorsContext)
  const error = errorProp ?? (name ? errors?.[name] : undefined)
  const [claim] = useState(() => {
    let n = 0
    return () => {
      if (++n > 1) warnOnce('field-multi', 'A Field wraps more than one control; they share one id. Use one Field per control.')
      return () => {
        n--
      }
    }
  })
  const descriptionId = `${id}-description`
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  const labelId = `${id}-label`
  const describedBy = [description ? descriptionId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined
  const labelElement = (
    <FieldLabel id={labelId} htmlFor={id} required={required} className={hideLabel ? 'sr-only' : undefined}>
      {/* An array for FieldLabel (the marker follows), so the text gets its own keyed element here. */}
      {typeof label === 'string' ? <span key={label}>{label}</span> : label}
      {optional && !required && <span className="ms-1 font-normal text-fg-muted">({labels.optional})</span>}
    </FieldLabel>
  )
  const descriptionElement = description ? (
    <p id={descriptionId} className="text-sm text-fg-muted">
      {description}
    </p>
  ) : null
  return (
    <FieldContext value={{ id, describedBy, invalid: !!error, required, disabled, labelId, name, claim }}>
      <div
        className={cn(
          'flex flex-col gap-1.5',
          orientation === 'horizontal' && 'sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] sm:gap-x-4 sm:[&>*]:col-start-2 sm:[&>:first-child]:col-start-1',
          className,
        )}
      >
        {hint || labelExtra ? (
          <div className="flex items-center gap-1">
            {labelElement}
            {/* Outside the <label> so clicking it does not focus the control. */}
            {hint && <button
              type="button"
              aria-label={labels.hint}
              aria-expanded={hintOpen}
              aria-controls={hintId}
              onClick={() => setHintOpen((open) => !open)}
              className="relative inline-flex size-6 cursor-pointer after:absolute after:-inset-3 after:content-[''] items-center justify-center rounded-pill text-fg-muted hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <Info aria-hidden="true" className="size-3.5" />
            </button>}
            {labelExtra && <div className="ms-auto flex shrink-0 items-center"><FieldReset>{labelExtra}</FieldReset></div>}
          </div>
        ) : (
          labelElement
        )}
        {hint && (
          <div id={hintId} hidden={!hintOpen} className="text-sm text-fg-muted">
            {hint}
          </div>
        )}
        {descriptionPlacement === 'before' && descriptionElement}
        {children}
        {descriptionPlacement === 'after' && descriptionElement}
        {error && <FieldError id={errorId}>{error}</FieldError>}
      </div>
    </FieldContext>
  )
}
