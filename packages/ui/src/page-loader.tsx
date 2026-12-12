'use client'

import type { ComponentProps, ReactNode } from 'react'
import { useLabels, type LabelsOf } from './labels'
import { Spinner } from './spinner'
import { cn } from './utils'

export interface PageLoaderProps extends ComponentProps<'div'> {
  /** Visible text under the spinner. Defaults to `labels.loading`. */
  label?: ReactNode
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'pageLoader'>
}

/** Full-area loading state: a large spinner with a status line, sized like the page content. */
export function PageLoader({ label, labels: labelOverrides, className, ...props }: PageLoaderProps) {
  const l = useLabels('pageLoader', labelOverrides)
  const text = label ?? l.loading
  return (
    <div
      role="status"
      {...props}
      className={cn('flex min-h-100 flex-col items-center justify-center gap-4 px-6 py-12 text-center', className)}
    >
      {/* The visible text names the region; the spinner's own status and screen-reader text are hidden. */}
      <Spinner size="lg" aria-hidden="true" />
      <p key={typeof text === 'string' ? text : undefined} className="text-sm text-fg-muted">
        {text}
      </p>
    </div>
  )
}
