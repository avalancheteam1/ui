import { cloneElement, type ComponentProps, type ReactElement, type ReactNode } from 'react'
import { Heading } from './heading'
import { AppLink } from './link-provider'
import { cn } from './utils'

const interactiveClass =
  'transition duration-(--t1-duration) ease-t1 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-glow motion-reduce:transition-none motion-reduce:hover:translate-y-0'

export interface CardProps extends ComponentProps<'div'> {
  /** `solid` (default): raised surface with a shadow. `hairline`: barely-there fill and a hairline border, for content on the page canvas. */
  variant?: 'solid' | 'hairline'
  /** Lift and accent border on hover, for cards that are (or wrap) a link. */
  interactive?: boolean
  /** Inner padding: `default` 1.5rem, `compact` 1rem, `none` for content that goes edge to edge (hairline rows, a sticky save bar). */
  padding?: 'default' | 'compact' | 'none'
  /** Accent border and ring: "your item" in a list of cards. */
  highlighted?: boolean
  /** Render another element instead of the `div`: `render={<a href="/x" />}`, `<button />`, `<section />`. Its own props and className are kept. */
  render?: ReactElement<{ className?: string }>
  /** Makes the whole card a link through the `LinkProvider` router link. */
  href?: string
}

const paddings = { default: 'p-6', compact: 'p-4', none: 'p-0' }

function cardClasses(
  surface: string,
  { interactive, padding, highlighted, className }: { interactive: boolean; padding: keyof typeof paddings; highlighted: boolean; className?: string },
) {
  return cn(
    'min-w-0 rounded-card border',
    highlighted ? 'border-accent ring-1 ring-accent' : 'border-border',
    paddings[padding],
    surface,
    interactive && interactiveClass,
    className,
  )
}

function renderCard(classes: string, { render: renderProp, href, ...props }: Pick<CardProps, 'render' | 'href'> & ComponentProps<'div'>) {
  const render = renderProp ?? (href === undefined ? undefined : <AppLink href={href} />)
  if (render) return cloneElement(render, { ...props, className: cn(classes, render.props.className) } as object, props.children)
  return <div {...props} className={classes} />
}

/** Surface container: solid (default) or hairline. */
export function Card({ variant = 'solid', interactive = false, padding = 'default', highlighted = false, className, ...props }: CardProps) {
  return renderCard(cardClasses(variant === 'solid' ? 'bg-surface shadow-card' : 'bg-surface-subtle', { interactive, padding, highlighted, className }), props)
}

/** Translucent, blurred variant of Card for use over imagery or gradients. Takes the same props as Card (except `variant`). */
export function GlassCard({ interactive = false, padding = 'default', highlighted = false, className, ...props }: Omit<CardProps, 'variant'>) {
  return renderCard(cardClasses('bg-surface-glass shadow-card backdrop-blur-xl', { interactive, padding, highlighted, className }), props)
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
          <span aria-hidden="true" className="mt-0.5 flex shrink-0 text-accent [&>svg]:size-5">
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
