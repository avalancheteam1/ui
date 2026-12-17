'use client'

import { Check, Copy, TriangleAlert } from 'lucide-react'
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { Button, type ButtonProps } from './button'
import { useLabels, type LabelsOf } from './labels'
import { IconButton, type IconButtonProps } from './icon-button'
import { cn } from './utils'

type Status = 'idle' | 'copied' | 'failed'

export interface CopyButtonProps extends Pick<ButtonProps, 'variant' | 'disabled' | 'className'> {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'copyButton'>
  /** As Button; icon-only buttons also take `xs` (compact 28px, for table rows). */
  size?: IconButtonProps['size']
  /** Text written to the clipboard. */
  value: string
  /** Visible text. Omit for an icon-only button (then `label` is its accessible name). */
  children?: ReactNode
  /** Accessible name (and tooltip) when icon-only. */
  label?: string
  /** Idle icon, replacing the copy glyph (e.g. a link icon for copy-link buttons). */
  icon?: ReactNode
  /**
   * @deprecated Use `labels.copied`.
   */
  copiedLabel?: string
  /**
   * @deprecated Use `labels.failed`.
   */
  failedLabel?: string
  /** How long the success/failure state shows, in ms. */
  resetMs?: number
  /** Replaces `navigator.clipboard.writeText` (fallbacks, tests, demos). Must reject on failure. */
  writeText?: (value: string) => Promise<void>
  onCopy?: () => void
  onError?: (error: unknown) => void
}

/** Copies `value` with `navigator.clipboard`. Success and failure are shown and announced (aria-live), never silent. */
export function CopyButton({
  value,
  children,
  label,
  icon: idleIcon,
  copiedLabel,
  failedLabel,
  labels: labelOverrides,
  resetMs = 2000,
  variant = 'ghost',
  size,
  className,
  writeText = (text) => navigator.clipboard.writeText(text),
  onCopy,
  onError,
  ...rest
}: CopyButtonProps) {
  const l = useLabels('copyButton', labelOverrides, { copy: label, copied: copiedLabel, failed: failedLabel })
  const [status, setStatus] = useState<Status>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy(event: MouseEvent) {
    // Copy buttons often sit in clickable rows and cards; copying must not also open them.
    event.stopPropagation()
    let next: Status = 'copied'
    try {
      // Undefined in insecure contexts: the TypeError lands in the failure state.
      await writeText(value)
      onCopy?.()
    } catch (error) {
      next = 'failed'
      onError?.(error)
    }
    setStatus(next)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setStatus('idle'), resetMs)
  }

  const Icon = status === 'copied' ? Check : status === 'failed' ? TriangleAlert : Copy
  const icon =
    status === 'idle' && idleIcon ? (
      <span aria-hidden="true" className="flex [&>svg]:size-4">
        {idleIcon}
      </span>
    ) : (
      <Icon
        aria-hidden="true"
        className={cn('size-4', status === 'copied' && 'text-tone-success', status === 'failed' && 'text-tone-danger')}
      />
    )
  // All three texts share one grid cell and only the current one is visible, so the button keeps
  // the width of the longest and does not jump when it switches. `invisible` also drops the others
  // from the accessible name. Nothing is inserted or removed, so a translated page keeps working.
  const texts: [Status, ReactNode][] = [['idle', children], ['copied', l.copied], ['failed', l.failed]]
  return (
    <>
      {children ? (
        <Button {...rest} variant={variant} size={size === 'xs' ? 'sm' : size} className={className} onClick={copy}>
          {icon}
          <span className="grid justify-items-center">
            {texts.map(([s, text]) => (
              <span
                key={s}
                aria-hidden={s !== status || undefined}
                className={cn('col-start-1 row-start-1', s !== status && 'invisible')}
              >
                {text}
              </span>
            ))}
          </span>
        </Button>
      ) : (
        <IconButton {...rest} variant={variant} size={size} className={className} aria-label={l.copy} onClick={copy}>
          {icon}
        </IconButton>
      )}
      <span role="status" aria-live="polite" className="sr-only">
        {status === 'copied' ? l.copied : status === 'failed' ? l.failed : ''}
      </span>
    </>
  )
}
