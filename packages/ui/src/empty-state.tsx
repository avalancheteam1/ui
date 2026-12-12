import type { ComponentProps, ReactNode } from 'react'
import { Heading } from './heading'
import { cn } from './utils'

export interface EmptyStateProps extends Omit<ComponentProps<'div'>, 'title'> {
  title: ReactNode
  description?: ReactNode
  /** Decorative icon shown above the title. */
  icon?: ReactNode
  /** Call to action, usually a Button. */
  action?: ReactNode
  /** Element of the title. Defaults to `p`; use a heading level when the empty state stands in for a section. */
  titleAs?: 'p' | 'h2' | 'h3' | 'h4'
  /** Dashed rounded frame around the block (an empty panel). */
  dashed?: boolean
  /** `compact`: less padding and a smaller icon and title, for a card, a tab or a table. Default `default`. */
  size?: 'default' | 'compact'
}

/** Centered "nothing here yet" block with optional icon, description and action. */
export function EmptyState({ title, description, icon, action, titleAs: Title = 'p', dashed = false, size = 'default', className, ...props }: EmptyStateProps) {
  return (
    <div
      {...props}
      className={cn(
        'flex flex-col items-center text-center',
        size === 'compact' ? 'gap-2 px-4 py-6' : 'gap-3 px-6 py-12',
        dashed && 'rounded-card border border-dashed border-border',
        className,
      )}
    >
      {icon && (
        <div aria-hidden="true" className={cn('text-fg-muted', size === 'compact' ? '[&>svg]:size-6' : '[&>svg]:size-10')}>
          {icon}
        </div>
      )}
      <Heading as={Title} size={size === 'compact' ? 'base' : 'lg'} stop={false}>
        {title}
      </Heading>
      {description && <p className="max-w-md text-sm text-fg-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
