import type { ComponentProps, ReactNode } from 'react'
import { Heading } from './heading'
import { cn } from './utils'

export interface PageHeaderProps extends Omit<ComponentProps<'header'>, 'title'> {
  title: ReactNode
  description?: ReactNode
  /** Rendered above the title, e.g. a BackLink. */
  back?: ReactNode
  /** Right-aligned actions, e.g. Buttons. */
  actions?: ReactNode
  /** Badge or status next to the title, e.g. `<Badge>Draft</Badge>` or a StatusPill. */
  badge?: ReactNode
  /** Decorative icon left of the title. */
  icon?: ReactNode
  /** Heading level. Defaults to h1; use h2 when the page already has an h1 (e.g. a sub-page inside a layout). */
  as?: 'h1' | 'h2'
}

/** Page title (h1) with optional icon, description, back link and actions. */
export function PageHeader({ title, description, back, actions, icon, badge, as = 'h1', className, ...props }: PageHeaderProps) {
  return (
    <header {...props} className={cn('flex flex-col gap-3', className)}>
      {back}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <div className="flex min-w-0 items-center gap-3">
              {icon && (
                <span aria-hidden="true" className="flex shrink-0 text-accent [&>svg]:size-7">
                  {icon}
                </span>
              )}
              <Heading as={as} className="min-w-0 break-words">
                {title}
              </Heading>
            </div>
            {badge && <span className="flex shrink-0 flex-wrap items-center gap-2">{badge}</span>}
          </div>
          {description && <p className="mt-1 text-fg-muted">{description}</p>}
        </div>
        {actions && <div className="flex min-w-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </header>
  )
}
