'use client'

import { Reply, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Avatar } from './avatar'
import { Button } from './button'
import { ConfirmDialog } from './confirm-dialog'
import { IconButton } from './icon-button'
import { useExplicitLocale, useLabels, type Team1Labels } from './labels'
import { formatDate, formatDateTime, toIso } from './utils'
import { Textarea } from './textarea'

export interface Comment {
  id: string
  author: { name: string; avatarSrc?: string }
  body: ReactNode
  createdAt: Date
  parentId?: string
  /** Shows the delete button (the server stays the authority). */
  canDelete?: boolean
}

export interface CommentThreadProps {
  comments: Comment[]
  /** Posts a comment (`parentId` null for top level). Reject to show the error; resolve to clear the composer. */
  onReply: (parentId: string | null, text: string) => Promise<unknown>
  onDelete?: (id: string) => void | Promise<unknown>
  /** Shows the composers. */
  canPost?: boolean
  /** Reply levels below a top-level comment. Default 1. */
  maxDepth?: number
  labels?: Partial<Team1Labels['commentThread']>
}

type Labels = Team1Labels['commentThread']

function Composer({
  placeholder,
  labels,
  onSubmit,
  onCancel,
}: {
  placeholder: string
  labels: Labels
  onSubmit: (text: string) => Promise<unknown>
  onCancel?: () => void
}) {
  const [text, setText] = useState('')
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)

  async function submit() {
    setPending(true)
    setFailed(false)
    try {
      await onSubmit(text.trim())
      setText('')
      onCancel?.()
    } catch {
      setFailed(true)
    } finally {
      setPending(false)
    }
  }

  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        if (text.trim() && !pending) void submit()
      }}
    >
      <Textarea aria-label={placeholder} placeholder={placeholder} rows={2} autoResize readOnly={pending} value={text} onChange={(e) => setText(e.target.value)} />
      {failed && (
          <p role="alert" className="text-sm text-tone-danger">
            {labels.error}
          </p>
        )}
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button variant="ghost" size="sm" onClick={onCancel} disabled={pending}>
            {labels.cancel}
          </Button>
        )}
        <Button type="submit" size="sm" loading={pending} disabled={!text.trim()}>
          {labels.post}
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
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  const s = Math.round((date.getTime() - Date.now()) / 1000)
  if (Math.abs(s) >= 7 * 86400) return formatDate(date, { locale })
  for (const [unit, size] of units) if (Math.abs(s) >= size) return rtf.format(Math.round(s / size), unit)
  return rtf.format(0, 'second')
}

/** Threaded comments with a composer, inline replies and confirmed delete. Data and posting stay in the app. */
export function CommentThread({ comments, onReply, onDelete, canPost = true, maxDepth = 1, labels: l }: CommentThreadProps) {
  const labels = useLabels('commentThread', l)
  const locale = useExplicitLocale()
  const [replyTo, setReplyTo] = useState<string | null>(null)

  function render(parentId: string | undefined, depth: number): ReactNode {
    const items = comments.filter((c) => c.parentId === parentId)
    if (!items.length) return null
    return (
      <ul className={depth ? 'ms-4 flex flex-col gap-4 border-s border-border ps-4 sm:ms-10' : 'flex flex-col gap-6'}>
        {items.map((c) => (
          <li key={c.id} className="flex gap-3">
            <Avatar name={c.author.name} src={c.author.avatarSrc} size="sm" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-semibold text-fg-strong">{c.author.name}</span>
                <time dateTime={toIso(c.createdAt)} title={formatDateTime(c.createdAt, { locale }) || undefined} suppressHydrationWarning className="text-fg-muted">
                  {toIso(c.createdAt) ? relative(c.createdAt, locale) : ''}
                </time>
              </div>
              <div className="text-sm break-words text-fg">{c.body}</div>
              <div className="flex items-center gap-1">
                {canPost && depth < maxDepth && (
                  <Button variant="ghost" size="sm" onClick={() => setReplyTo(c.id)}>
                    <Reply aria-hidden="true" className="size-4" />
                    {labels.reply}
                  </Button>
                )}
                {c.canDelete && onDelete && (
                  <ConfirmDialog
                    tone="danger"
                    title={labels.deleteTitle}
                    confirmLabel={labels.delete}
                    cancelLabel={labels.cancel}
                    onConfirm={() => onDelete(c.id)}
                    trigger={<IconButton variant="ghost" size="sm" tone="danger" aria-label={labels.delete}><Trash2 aria-hidden="true" className="size-4" /></IconButton>}
                  />
                )}
              </div>
              {replyTo === c.id && (
                <Composer
                  placeholder={labels.replyPlaceholder}
                  labels={labels}
                  onSubmit={(text) => onReply(c.id, text)}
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

  return (
    <div className="flex flex-col gap-6">
      {canPost && <Composer placeholder={labels.placeholder} labels={labels} onSubmit={(text) => onReply(null, text)} />}
      {render(undefined, 0)}
    </div>
  )
}
