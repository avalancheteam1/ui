'use client'

import type { ComponentProps } from 'react'
import { Button } from './button'
import { useLabels, type LabelsOf } from './labels'
import { cn } from './utils'

export interface ErrorBannerProps extends ComponentProps<'div'> {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'errorBanner'>
  /** Shows a retry button when set. */
  onRetry?: () => void
  /**
   * @deprecated Use `labels.retry`.
   */
  retryLabel?: string
}

/** Inline error strip. Put the message in children; renders nothing while children are empty, so `<ErrorBanner>{error}</ErrorBanner>` can stay mounted. */
export function ErrorBanner({ onRetry, retryLabel, labels: labelOverrides, className, children, ...props }: ErrorBannerProps) {
  const l = useLabels('errorBanner', labelOverrides, { retry: retryLabel })
  if (children == null || children === false || children === '') return null
  return (
    <div
      role="alert"
      {...props}
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 rounded-control border border-tone-danger bg-tone-danger-soft px-4 py-3 text-sm text-fg-strong',
        className,
      )}
    >
      <div className="min-w-0">{children}</div>
      {onRetry && (
        <Button variant="danger" size="sm" onClick={onRetry}>
          {l.retry}
        </Button>
      )}
    </div>
  )
}
