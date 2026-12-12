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
                description={l.regenerateDescription}
                confirmLabel={l.regenerate}
                cancelLabel={l.cancel}
                onConfirm={onRegenerate}
                onError={() => setFailed(true)}
                onCancel={() => setFailed(false)}
                trigger={<Button variant="secondary" size="sm">{l.regenerate}</Button>}
              />
              <ConfirmDialog
                tone="danger"
                title={l.disableTitle}
                description={l.disableDescription}
                confirmLabel={l.disable}
                cancelLabel={l.cancel}
                onConfirm={onDisable}
                onError={() => setFailed(true)}
                onCancel={() => setFailed(false)}
                trigger={<Button variant="danger" size="sm">{l.disable}</Button>}
              />
            </div>
          </>
        )}
        <p role="alert" className="text-sm text-tone-danger empty:hidden">
          {failed ? l.error : null}
        </p>
      </div>
    </div>
  )
}
