'use client'

import type { ComponentProps, ReactNode } from 'react'
import { Button } from './button'
import { Heading } from './heading'
import { useLabels, type LabelsOf } from './labels'
import { cn } from './utils'

export interface LoadErrorProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'loadError'>
  title?: ReactNode
  message?: ReactNode
  /** Shows a retry button when set. */
  onRetry?: () => void
  /**
   * @deprecated Use `labels.retry`.
   */
  retryLabel?: string
  /** Decorative icon above the title (block mode only). */
  icon?: ReactNode
  /** One inline line (`title: message` and a retry link) for tight spots such as a card or a feed. */
  compact?: boolean
}

/** Block-level "could not load" state with an optional retry. */
export function LoadError({
  title,
  message,
  onRetry,
  retryLabel,
  labels: labelOverrides,
  icon,
  compact = false,
  className,
  ...props
}: LoadErrorProps) {
  const l = useLabels('loadError', labelOverrides, { retry: retryLabel })
  if (title === undefined) title = l.title
  if (message === undefined) message = l.message
  if (compact) {
    return (
      <div role="alert" {...props} className={cn('text-xs text-tone-danger', className)}>
        <span>{title}</span>
        {message && (
          <span>
            : <span>{message}</span>
          </span>
        )}
        {onRetry && (
          <>
            {' '}
            <button
              type="button"
              onClick={onRetry}
              className="cursor-pointer rounded-chip underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              {l.retry}
            </button>
          </>
        )}
      </div>
    )
  }
  return (
    <div
      role="alert"
      {...props}
      className={cn('flex flex-col items-center gap-3 px-6 py-12 text-center', className)}
    >
      {icon && (
        <div aria-hidden="true" className="text-tone-danger [&>svg]:size-10">
          {icon}
        </div>
      )}
      <Heading as="p" size="lg" stop={false} className="text-tone-danger">
        {title}
      </Heading>
      {message && <p className="max-w-md text-sm text-fg-muted">{message}</p>}
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          {l.retry}
        </Button>
      )}
    </div>
  )
}
