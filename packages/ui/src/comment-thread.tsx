'use client'

import { Lock, Pencil, Reply, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Avatar } from './avatar'
import { Button } from './button'
import { ConfirmDialog } from './confirm-dialog'
import { relativeTimeFormat } from './internal/intl'
import { IconButton } from './icon-button'
import { useExplicitLocale, useLabels, type Team1Labels } from './labels'
import { formatDate, formatDateTime, toIso } from './utils'
import { Textarea } from './textarea'
import { Checkbox } from './checkbox'

export interface Comment {
  id: string
  author: { name: string; avatarSrc?: string }
  /** Shown after the author's name, e.g. `<Badge>Team</Badge>`. */
  badge?: ReactNode
  /** Rendered as given: plain text, or rich text the app renders. */
  body: ReactNode
  createdAt: Date
  parentId?: string
  /** Shows the delete button (the server stays the authority). */
  canDelete?: boolean
  /** Shows the edit button. Needs `text`, the plain text the editor starts with, and `onEdit` on the thread. */
  canEdit?: boolean
  /** The comment as plain text (or markdown), the starting value of the editor. */
  text?: string
  /** `false` hides the reply button for this comment (a locked thread, a deleted parent). Default true. */
  canReply?: boolean
  /** An internal note: marked with an icon and a label, so it is never mistaken for a public comment. */
  internal?: boolean
  /** Set when the comment was changed after posting; shows "edited" next to the time. */
  editedAt?: Date
}

/** What a custom editor receives (a rich-text editor, a mention input). */
export interface CommentEditorProps {
  value: string
  onValueChange: (value: string) => void
  placeholder: string
  disabled: boolean
}

export interface CommentThreadProps {
  comments: Comment[]
  /** Posts a comment (`parentId` null for top level). Reject to show the error; resolve to clear the composer. */
  onReply: (parentId: string | null, text: string, options: { internal: boolean }) => Promise<unknown>
  /** Saves an edited comment. Reject to show the error; resolve to close the editor. */
  onEdit?: (id: string, text: string) => Promise<unknown>
  /** Shows an "Internal note" checkbox in the composers; the choice arrives as `options.internal` in `onReply`. */
  allowInternal?: boolean
  /** Replaces the text area of the composers and the editor (a rich-text editor). It owns the text as a string, so `onReply` and `onEdit` stay plain. */
  renderEditor?: (props: CommentEditorProps) => ReactNode
  onDelete?: (id: string) => void | Promise<unknown>
  /** Shows the composers. */
  canPost?: boolean
  /** A closed discussion: no composer and no reply buttons, a "Discussion is closed" line (`labels.closed`) instead. */
  closed?: boolean
  /** Reply levels below a top-level comment. Default 1. */
  maxDepth?: number
  /** Where the composer for a new comment sits. `bottom` suits a chat-like, oldest-first thread. Default `top`. */
  composerPosition?: 'top' | 'bottom'
  /** The unsent text of a composer (`parentId` null for a new comment) on every change, and '' once it is posted or cancelled. */
  onDraftChange?: (text: string, parentId: string | null) => void
  labels?: Partial<Team1Labels['commentThread']>
}

type Labels = Team1Labels['commentThread']

function Composer({
  placeholder,
  labels,
  onSubmit,
  onCancel,
  onDraft,
  initial = '',
  submitLabel,
  allowInternal = false,
  renderEditor,
}: {
  placeholder: string
  labels: Labels
  onSubmit: (text: string, options: { internal: boolean }) => Promise<unknown>
  onCancel?: () => void
  onDraft?: (text: string) => void
  initial?: string
  submitLabel?: string
  allowInternal?: boolean
  renderEditor?: (props: CommentEditorProps) => ReactNode
}) {
  const [text, setText] = useState(initial)
  const [internal, setInternal] = useState(false)
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const change = (next: string) => {
    setText(next)
    onDraft?.(next)
  }

  // An editor opened from a button (edit, reply) takes the focus; the composer at the top of the thread does not.
  const opened = !!onCancel
  useEffect(() => {
    if (opened) form.current?.querySelector<HTMLElement>('textarea, input, [contenteditable="true"]')?.focus()
  }, [opened])

  async function submit() {
    setPending(true)
    setFailed(false)
    try {
      await onSubmit(text.trim(), { internal })
      if (!initial) change('')
      setInternal(false)
      onCancel?.()
    } catch {
      setFailed(true)
    } finally {
      setPending(false)
    }
  }

  return (
    <form
      ref={form}
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        if (text.trim() && !pending) void submit()
      }}
    >
      {renderEditor ? (
        renderEditor({ value: text, onValueChange: change, placeholder, disabled: pending })
      ) : (
        <Textarea aria-label={placeholder} placeholder={placeholder} rows={2} autoResize readOnly={pending} value={text} onChange={(e) => change(e.target.value)} />
      )}
      {allowInternal && <Checkbox checked={internal} onCheckedChange={setInternal} label={labels.internal} description={labels.internalHint} disabled={pending} />}
      {failed && (
          <p role="alert" className="text-sm text-tone-danger">
            {labels.error}
          </p>
        )}
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button
            variant="ghost"
            size="sm"
            disabled={pending}
            onClick={() => {
              onDraft?.('')
              onCancel()
            }}
          >
            {labels.cancel}
          </Button>
        )}
        <Button type="submit" size="sm" loading={pending} disabled={!text.trim()}>
          {submitLabel ?? labels.post}
        </Button>
      </div>
    </form>
  )
}

const units: [Intl.RelativeTimeFormatUnit, number][] = [
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
]

function relative(date: Date, locale?: string) {
  const rtf = relativeTimeFormat(locale)
  const s = Math.round((date.getTime() - Date.now()) / 1000)
  if (Math.abs(s) >= 7 * 86400) return formatDate(date, { locale })
  for (const [unit, size] of units) if (Math.abs(s) >= size) return rtf.format(Math.round(s / size), unit)
  return rtf.format(0, 'second')
}

/** Threaded comments with a composer, inline replies and confirmed delete. Data and posting stay in the app. */
export function CommentThread({ comments, onReply, onEdit, allowInternal, renderEditor, onDelete, canPost: canPostProp = true, closed, maxDepth = 1, composerPosition = 'top', onDraftChange, labels: l }: CommentThreadProps) {
  const canPost = canPostProp && !closed
  const labels = useLabels('commentThread', l)
  const locale = useExplicitLocale()
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const [deleteFailed, setDeleteFailed] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  // The button that opened the editor, to give the focus back when the editor closes.
  const opener = useRef<string | null>(null)

  useEffect(() => {
    if (editing !== null || replyTo !== null || !opener.current) return
    // Only when the closed editor held the focus: the user may have moved on while it was saving.
    if (document.activeElement === document.body) root.current?.querySelector<HTMLElement>(`[data-opener="${CSS.escape(opener.current)}"]`)?.focus()
    opener.current = null
  }, [editing, replyTo])

  const ids = new Set(comments.map((c) => c.id))
  function render(parentId: string | undefined, depth: number): ReactNode {
    // A reply whose parent is not in the list (deleted, on another page) is shown at the top level instead of being lost.
    const items = comments.filter((c) => (c.parentId !== undefined && ids.has(c.parentId) ? c.parentId : undefined) === parentId)
    if (!items.length) return null
    return (
      <ul className={depth ? 'ms-4 flex flex-col gap-4 border-s border-border ps-4 sm:ms-10' : 'flex flex-col gap-6'}>
        {items.map((c) => (
          <li key={c.id} className="flex gap-3">
            <Avatar name={c.author.name} src={c.author.avatarSrc} size="sm" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-semibold text-fg-strong">{c.author.name}</span>
                {c.badge}
                <time dateTime={toIso(c.createdAt)} title={formatDateTime(c.createdAt, { locale }) || undefined} suppressHydrationWarning className="text-fg-muted">
                  {toIso(c.createdAt) ? relative(c.createdAt, locale) : ''}
                </time>
                {c.editedAt && <span className="text-fg-muted">{`(${labels.edited})`}</span>}
                {c.internal && (
                  <span className="inline-flex items-center gap-1 rounded-pill bg-tone-warning-soft px-2 py-0.5 text-xs font-medium text-tone-warning">
                    <Lock aria-hidden="true" className="size-3" />
                    <span>{labels.internal}</span>
                  </span>
                )}
              </div>
              {editing === c.id && onEdit && c.text !== undefined ? (
                <Composer
                  placeholder={labels.placeholder}
                  labels={labels}
                  initial={c.text}
                  submitLabel={labels.save}
                  renderEditor={renderEditor}
                  onSubmit={(text) => onEdit(c.id, text)}
                  onCancel={() => setEditing((current) => (current === c.id ? null : current))}
                />
              ) : (
                <div className="text-sm break-words text-fg">{c.body}</div>
              )}
              <div className="flex items-center gap-1">
                {canPost && depth < maxDepth && c.canReply !== false && (
                  <Button variant="ghost" size="sm" data-opener={`reply-${c.id}`} onClick={() => {
                    opener.current = `reply-${c.id}`
                    // Opening another reply drops the one that was open.
                    if (replyTo !== null && replyTo !== c.id) onDraftChange?.('', replyTo)
                    setReplyTo(c.id)
                  }}>
                    <Reply aria-hidden="true" className="size-4" />
                    {labels.reply}
                  </Button>
                )}
                {c.canEdit && onEdit && c.text !== undefined && editing !== c.id && (
                  <Button variant="ghost" size="sm" data-opener={`edit-${c.id}`} onClick={() => { opener.current = `edit-${c.id}`; setEditing(c.id) }}>
                    <Pencil aria-hidden="true" className="size-4" />
                    {labels.edit}
                  </Button>
                )}
                {c.canDelete && onDelete && (
                  <ConfirmDialog
                    tone="danger"
                    title={labels.deleteTitle}
                    confirmLabel={labels.delete}
                    cancelLabel={labels.cancel}
                    description={
                      deleteFailed && (
                        <span role="alert" className="block text-tone-danger">
                          {labels.deleteError}
                        </span>
                      )
                    }
                    onOpenChange={() => setDeleteFailed(false)}
                    onConfirm={() => {
                      setDeleteFailed(false)
                      return onDelete(c.id)
                    }}
                    onError={() => setDeleteFailed(true)}
                    trigger={<IconButton variant="ghost" size="sm" tone="danger" aria-label={labels.delete}><Trash2 aria-hidden="true" className="size-4" /></IconButton>}
                  />
                )}
              </div>
              {replyTo === c.id && (
                <Composer
                  placeholder={labels.replyPlaceholder}
                  labels={labels}
                  allowInternal={allowInternal}
                  renderEditor={renderEditor}
                  onDraft={(text) => onDraftChange?.(text, c.id)}
                  onSubmit={(text, options) => onReply(c.id, text, options)}
                  onCancel={() => setReplyTo((current) => current === c.id ? null : current)}
                />
              )}
              {render(c.id, depth + 1)}
            </div>
          </li>
        ))}
      </ul>
    )
  }

  const composer = canPost && (
    <Composer
      placeholder={labels.placeholder}
      labels={labels}
      allowInternal={allowInternal}
      renderEditor={renderEditor}
      onDraft={(text) => onDraftChange?.(text, null)}
      onSubmit={(text, options) => onReply(null, text, options)}
    />
  )

  return (
    <div ref={root} className="flex flex-col gap-6">
      {closed && (
        <p className="flex items-center gap-2 text-sm text-fg-muted">
          <Lock aria-hidden="true" className="size-4" />
          <span>{labels.closed}</span>
        </p>
      )}
      {composerPosition === 'top' && composer}
      {render(undefined, 0)}
      {composerPosition === 'bottom' && composer}
    </div>
  )
}
