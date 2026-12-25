'use client'

import { Check, Pencil, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { IconButton } from './icon-button'
import { Input } from './input'
import { Textarea } from './textarea'
import { cn } from './utils'
import { isComposing } from './internal/is-composing'
import { useLabels, type LabelsOf } from './labels'

export interface InlineEditInputProps {
  value: string
  onValueChange: (value: string) => void
  onKeyDown: (event: KeyboardEvent) => void
  disabled: boolean
  'aria-label': string
  'aria-invalid'?: boolean
  'aria-describedby'?: string
  autoFocus: boolean
}

export interface InlineEditProps {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'inlineEdit'>
  value: string
  /** Called with the new value. While the promise is pending the controls are disabled; a rejection, or a returned (or resolved) non-empty string, keeps edit mode open and shows that message. */
  onSave: (value: string) => void | string | null | Promise<unknown>
  /** Input type of the default editor: `number` or `date` (the value stays a string, `YYYY-MM-DD` for a date; format it with `display`). Ignored with `multiline` or `renderInput`. */
  type?: 'text' | 'number' | 'date'
  /** Shown when `value` is empty. */
  placeholder?: string
  /** Names the edit button and the input, e.g. "Project name". */
  label: string
  /** Shows this node instead of the raw text while not editing, e.g. a formatted date or a link. Not used for an empty value (the placeholder shows). */
  display?: (value: string) => ReactNode
  /** Edit in a `Textarea`: Enter inserts a line break, Cmd/Ctrl+Enter saves. Ignored with `renderInput`. */
  multiline?: boolean
  /** Saves when focus leaves the editor (not for Cancel or Escape); an unchanged value just closes it. */
  saveOnBlur?: boolean
  /** Custom editor (textarea, select, ...). Receives the props it must spread. Default is `Input`, or `Textarea` with `multiline`. */
  renderInput?: (props: InlineEditInputProps) => ReactNode
  /**
   * @deprecated Use `labels.edit`.
   */
  editLabel?: string
  /**
   * @deprecated Use `labels.save`.
   */
  saveLabel?: string
  /**
   * @deprecated Use `labels.cancel`.
   */
  cancelLabel?: string
  /**
   * Shown when `onSave` rejects without an Error message.
   * @deprecated Use `labels.error`.
   */
  errorText?: string
  className?: string
}

// Safari does not focus a clicked button: the input would blur without a target and `saveOnBlur` would save on Cancel.
const keepFocus = (event: MouseEvent) => event.preventDefault()

/** Click-to-edit text. Enter saves, Escape cancels. */
export function InlineEdit({
  value,
  onSave,
  placeholder,
  label,
  renderInput,
  display,
  multiline,
  type = 'text',
  saveOnBlur,
  editLabel,
  saveLabel,
  cancelLabel,
  errorText,
  labels: labelOverrides,
  className,
}: InlineEditProps) {
  const l = useLabels('inlineEdit', labelOverrides, { placeholder, edit: editLabel, save: saveLabel, cancel: cancelLabel, error: errorText })
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const errorId = useId()
  const hintId = useId()
  const root = useRef<HTMLDivElement>(null)
  // True while the focus belongs to this component: false once the user left the editor (`saveOnBlur`).
  const ownsFocus = useRef(false)

  // Closing unmounts the focused control and saving disables it; both drop the focus to <body>.
  useEffect(() => {
    if (pending || !ownsFocus.current) return
    if (document.activeElement === document.body) root.current?.querySelector<HTMLElement>(editing ? 'input, textarea, select, [contenteditable="true"]' : '[data-edit]')?.focus()
    if (!editing) ownsFocus.current = false
  }, [editing, pending])

  function open() {
    ownsFocus.current = true
    setDraft(value)
    setError(null)
    setEditing(true)
  }

  async function save() {
    if (pending) return
    if (draft === value) return setEditing(false)
    setPending(true)
    setError(null)
    try {
      const result = await onSave(draft)
      // A returned string is a validation message: stay in edit mode and show it.
      if (typeof result === 'string' && result) setError(result)
      else setEditing(false)
    } catch (e) {
      // A thrown string is the message too (`throw 'Name is taken'`, a rejected promise with a plain string).
      setError(typeof e === 'string' && e ? e : e instanceof Error && e.message ? e.message : l.error)
    } finally {
      setPending(false)
    }
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault()
      // A surrounding dialog must not close with it.
      event.stopPropagation()
      if (!pending) setEditing(false)
    } else if (
      event.key === 'Enter' &&
      !isComposing(event) &&
      (event.target instanceof HTMLTextAreaElement ? event.metaKey || event.ctrlKey : !event.shiftKey)
    ) {
      event.preventDefault()
      void save()
    }
  }

  if (!editing) {
    return (
      <div ref={root} className={cn('group inline-flex max-w-full items-center gap-1', className)}>
        {/* A larger target for the pointer; the pencil button is the control for keyboard and screen reader. */}
        {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
        <span
          data-no-row-click=""
          onClick={(event) => {
            // A link inside `display` keeps its click, and dragging over the text selects it.
            if ((event.target as Element).closest('a, button') || window.getSelection()?.toString()) return
            open()
          }}
          className={cn('min-w-0 cursor-text rounded-chip hover:bg-surface-hover', !display && 'truncate', !value && 'text-fg-muted')}
        >{value ? (display ? display(value) : value) : l.placeholder}</span>
        <IconButton
          variant="ghost"
          size="sm"
          aria-label={`${l.edit} ${label}`}
          onClick={open}
          data-edit=""
          className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100 max-sm:opacity-100"
        >
          <Pencil aria-hidden="true" className="size-4" />
        </IconButton>
      </div>
    )
  }

  const showHint = multiline && !renderInput
  const inputProps: InlineEditInputProps = {
    value: draft,
    onValueChange: setDraft,
    onKeyDown,
    disabled: pending,
    'aria-label': label,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': [showHint ? hintId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined,
    autoFocus: true,
  }

  return (
    <div
      ref={root}
      className={cn('flex flex-col gap-1', className)}
      onBlur={(event) => {
        if (!saveOnBlur || pending || event.currentTarget.contains(event.relatedTarget as Node | null)) return
        ownsFocus.current = false
        if (draft === value) setEditing(false)
        else void save()
      }}
    >
      <div className={cn('flex gap-2', multiline ? 'items-start' : 'items-center')}>
        {renderInput ? (
          renderInput(inputProps)
        ) : multiline ? (
          <Textarea {...inputProps} autoResize className="min-w-0 flex-1" />
        ) : (
          <Input
            {...inputProps}
            type={type}
            className="min-w-0 flex-1"
          />
        )}
        <IconButton variant="primary" size="md" aria-label={l.save} loading={pending} onMouseDown={keepFocus} onClick={() => void save()}>
          <Check aria-hidden="true" className="size-4" />
        </IconButton>
        <IconButton variant="secondary" size="md" aria-label={l.cancel} disabled={pending} onMouseDown={keepFocus} onClick={() => setEditing(false)}>
          <X aria-hidden="true" className="size-4" />
        </IconButton>
      </div>
      {showHint && (
        <p id={hintId} className="text-xs text-fg-muted">
          {l.saveHint}
        </p>
      )}
      <p id={errorId} role="alert" className="text-sm text-tone-danger empty:hidden">
        {error}
      </p>
    </div>
  )
}
