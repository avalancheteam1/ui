'use client'

import { useState, type ReactNode } from 'react'
import { Button } from './button'
import { ConfirmDialog } from './confirm-dialog'
import { CopyField } from './copy-field'
import { useLabels } from './labels'

export interface SecretLinkFieldLabels {
  link: string
  copy: string
  create: string
  regenerate: string
  regenerateTitle: string
  regenerateDescription: string
  disable: string
  disableTitle: string
  disableDescription: string
  cancel: string
  error: string
}


export interface SecretLinkFieldProps {
  /** The shareable URL, or `null` when no link exists. */
  url: string | null
  onCreate: () => Promise<unknown>
  onRegenerate: () => Promise<unknown>
  onDisable: () => Promise<unknown>
  /** Text above the create button while no link exists (what the link is for, who can open it). */
  emptyDescription?: ReactNode
  labels?: Partial<SecretLinkFieldLabels>
  className?: string
}

/** Shareable secret URL with copy, regenerate and disable (both confirmed), or a create button. */
export function SecretLinkField({ url, onCreate, onRegenerate, onDisable, emptyDescription, labels, className }: SecretLinkFieldProps) {
  const l = useLabels('secretLinkField', labels)
  const [creating, setCreating] = useState(false)
  const [failed, setFailed] = useState(false)

  async function create() {
    setCreating(true)
    setFailed(false)
    try {
      await onCreate()
    } catch {
      setFailed(true)
    } finally {
      setCreating(false)
    }
  }

  const error = failed && (
    <span role="alert" className="block text-tone-danger">
      {l.error}
    </span>
  )
  // The error belongs in the dialog: the page behind it is covered and hidden from assistive technology.
  const confirmProps = (description: string, action: () => Promise<unknown>) => ({
    description: (
      <>
        <span className="block">{description}</span>
        {error}
      </>
    ),
    onOpenChange: () => setFailed(false),
    onConfirm: () => {
      setFailed(false)
      return action()
    },
    onError: () => setFailed(true),
  })

  return (
    <div className={className}>
      <div className="flex flex-col gap-3">
        {url === null ? (
          <>
          {emptyDescription && <p className="text-sm text-fg-muted">{emptyDescription}</p>}
          <Button variant="secondary" className="w-fit" loading={creating} onClick={() => void create()}>
            {l.create}
          </Button>
          </>
        ) : (
          <>
            <CopyField value={url} labels={{ value: l.link, copy: l.copy }} />
            <div className="flex flex-wrap gap-2">
              <ConfirmDialog
                title={l.regenerateTitle}
                {...confirmProps(l.regenerateDescription, onRegenerate)}
                confirmLabel={l.regenerate}
                cancelLabel={l.cancel}
                trigger={<Button variant="secondary" size="sm">{l.regenerate}</Button>}
              />
              <ConfirmDialog
                tone="danger"
                title={l.disableTitle}
                {...confirmProps(l.disableDescription, onDisable)}
                confirmLabel={l.disable}
                cancelLabel={l.cancel}
                trigger={<Button variant="danger" size="sm">{l.disable}</Button>}
              />
            </div>
          </>
        )}
        <p role="alert" className="text-sm text-tone-danger empty:hidden">
          {failed && url === null ? l.error : null}
        </p>
      </div>
    </div>
  )
}
