'use client'

import type { ComponentProps } from 'react'
import { useLabels, type LabelsOf } from './labels'
import { cn } from './utils'

const sizes = { sm: 'size-4', md: 'size-6', lg: 'size-10' }
const borders = { sm: 'border-2', md: 'border-2', lg: 'border-4' }

export interface SpinnerProps extends ComponentProps<'span'> {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'spinner'>
  size?: keyof typeof sizes
  /** Accessible text announced to screen readers. */
  label?: string
}

/** Loading spinner. Stops rotating under `prefers-reduced-motion`. */
export function Spinner({ size = 'md', label, labels: labelOverrides, className, ...props }: SpinnerProps) {
  const l = useLabels('spinner', labelOverrides, { loading: label })
  return (
    <span role="status" {...props} className={cn('inline-flex text-fg-accent', sizes[size], className)}>
      <span
        aria-hidden="true"
        className={cn('size-full animate-spin rounded-full border-current border-t-transparent motion-reduce:animate-none', borders[size])}
      />
      <span className="sr-only">{l.loading}</span>
    </span>
  )
}
