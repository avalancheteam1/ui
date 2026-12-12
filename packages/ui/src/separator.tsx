import { Separator as BaseSeparator } from '@base-ui/react/separator'
import type { ReactNode } from 'react'
import { cn } from './utils'

export interface SeparatorProps extends BaseSeparator.Props {
  /** Text in the middle of a horizontal line ("or"). The text is read by screen readers; the lines are decorative. */
  label?: ReactNode
}

/** Thin dividing line, horizontal (default) or vertical; horizontal ones can carry a label. */
export function Separator({ orientation = 'horizontal', label, className, ...props }: SeparatorProps) {
  if (label && orientation === 'horizontal') {
    const { render: _render, ...rest } = props
    return (
      <div {...(rest as object)} className={cn('flex w-full items-center gap-3 text-xs text-fg-muted', className)}>
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
        <span className="shrink-0">{label}</span>
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
      </div>
    )
  }
  return (
    <BaseSeparator
      {...props}
      orientation={orientation}
      className={cn('shrink-0 bg-border', orientation === 'vertical' ? 'w-px self-stretch' : 'h-px w-full', className)}
    />
  )
}
