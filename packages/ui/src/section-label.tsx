import type { ComponentProps } from 'react'
import { cn } from './utils'

export interface SectionLabelProps extends ComponentProps<'h2'> {
  /** Heading level to render. Defaults to h2. */
  as?: 'h2' | 'h3' | 'h4' | 'p' | 'span'
}

/** Eyebrow: small, widely tracked uppercase label above a heading or a group of content. */
export function SectionLabel({ as: Tag = 'h2', className, ...props }: SectionLabelProps) {
  return (
    <Tag
      {...props}
      className={cn('text-xs font-medium tracking-[0.16em] text-fg-muted uppercase', className)}
    />
  )
}
