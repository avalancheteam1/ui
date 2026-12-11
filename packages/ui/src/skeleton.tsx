import type { ComponentProps } from 'react'
import { cn } from './utils'

/** Loading placeholder block. Size it with `className` (e.g. `h-4 w-40`). Hidden from assistive tech. */
export function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      aria-hidden="true"
      {...props}
      className={cn('animate-pulse rounded-control bg-surface-hover motion-reduce:animate-none', className)}
    />
  )
}
