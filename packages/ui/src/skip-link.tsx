'use client'

import type { ComponentProps } from 'react'
import { useLabels, type LabelsOf } from './labels'
import { cn } from './utils'

/** "Skip to main content" link, visible only while focused. Put it first in `<body>`; the target needs the matching id (default `#main`). */
export function SkipLink({ href = '#main', className, children, labels: labelOverrides, ...props }: ComponentProps<'a'> & { /** Per-instance strings; override the defaults and the `LabelsProvider`. */ labels?: LabelsOf<'skipLink'> }) {
  const labels = useLabels('skipLink', labelOverrides)
  return (
    <a
      href={href}
      {...props}
      className={cn(
        'sr-only z-(--t1-z-overlay) rounded-control bg-surface px-4 py-2 text-sm font-medium text-fg-strong focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
        className,
      )}
    >
      {children ?? labels.label}
    </a>
  )
}
