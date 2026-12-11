import type { ComponentProps, ReactNode } from 'react'
import { Heading } from './heading'
import { cn } from './utils'

const interactiveClass =
  'transition duration-(--t1-duration) ease-t1 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-glow motion-reduce:transition-none motion-reduce:hover:translate-y-0'

export interface CardProps extends ComponentProps<'div'> {
  /** `solid` (default): raised surface with a shadow. `hairline`: barely-there fill and a hairline border, for content on the page canvas. */
  variant?: 'solid' | 'hairline'
  /** Lift and accent border on hover, for cards that are (or wrap) a link. */
  interactive?: boolean
}

/** Surface container: solid (default) or hairline. */
export function Card({ variant = 'solid', interactive = false, className, ...props }: CardProps) {
  return (
    <div
      {...props}
      className={cn(
        'min-w-0 rounded-card border border-border p-6',
        variant === 'solid' ? 'bg-surface shadow-card' : 'bg-surface-subtle',
        interactive && interactiveClass,
        className,
      )}
    />
  )
}

/** Translucent, blurred variant of Card for use over imagery or gradients. */
export function GlassCard({ interactive = false, className, ...props }: Omit<CardProps, 'variant'>) {
  return (
    <div
      {...props}
      className={cn(
        'min-w-0 rounded-card border border-border bg-surface-glass p-6 shadow-card backdrop-blur-xl',
        interactive && interactiveClass,
        className,
      )}
    />
  )
}

export interface CardHeaderProps extends Omit<ComponentProps<'div'>, 'title'> {
  title: ReactNode
  description?: ReactNode
  /** Decorative icon left of the title. */
  icon?: ReactNode
  /** Right-aligned actions, e.g. a Button or a link. */
  action?: ReactNode
  /** Heading level of the title. Defaults to h2. */
  as?: 'h2' | 'h3' | 'h4'
}

/** Header row at the top of a Card: icon, title, description and actions. Children sit right of the title (e.g. a Badge). */
export function CardHeader({ title, description, icon, action, as: Tag = 'h2', className, children, ...props }: CardHeaderProps) {
  return (
    <div {...props} className={cn('mb-4 flex flex-wrap items-start justify-between gap-3', className)}>
      <div className="flex min-w-0 items-start gap-2.5">
        {icon && (
          <span aria-hidden="true" className="mt-0.5 flex shrink-0 text-fg-accent [&>svg]:size-5">
            {icon}
          </span>
        )}
        <div className="min-w-0">
          <Heading as={Tag} size="lg" stop={false} className="leading-snug">
            {title}
          </Heading>
          {description && <p className="mt-0.5 text-sm text-fg-muted">{description}</p>}
        </div>
        {children}
      </div>
      {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
    </div>
  )
}
