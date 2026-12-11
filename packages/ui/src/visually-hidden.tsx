import type { ComponentProps, ElementType } from 'react'
import { cn } from './utils'

export interface VisuallyHiddenProps extends ComponentProps<'span'> {
  as?: Extract<ElementType, 'span' | 'div' | 'p' | 'h2' | 'h3'>
}

/** Text only assistive technology gets. */
export function VisuallyHidden({ as: Tag = 'span', className, ...props }: VisuallyHiddenProps) {
  const El = Tag as 'span'
  return <El {...props} className={cn('sr-only', className)} />
}
