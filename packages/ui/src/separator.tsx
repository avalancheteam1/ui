import { Separator as BaseSeparator } from '@base-ui/react/separator'
import { cn } from './utils'

export type SeparatorProps = BaseSeparator.Props

/** Thin dividing line, horizontal (default) or vertical. */
export function Separator({ orientation = 'horizontal', className, ...props }: SeparatorProps) {
  return (
    <BaseSeparator
      {...props}
      orientation={orientation}
      className={cn('shrink-0 bg-border', orientation === 'vertical' ? 'w-px self-stretch' : 'h-px w-full', className)}
    />
  )
}
