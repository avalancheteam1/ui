'use client'

import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { Button } from './button'
import { Heading } from './heading'
import { useLabels, type LabelsOf } from './labels'
import { AppLink } from './link-provider'
import { cn } from './utils'

export interface AccessDeniedProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'accessDenied'>
  title?: ReactNode
  description?: ReactNode
  /** Back button as a plain button. */
  onBack?: () => void
  /** Back button as a link (`<a href>`). */
  backHref?: string
  /** Custom link element for client-side routing, e.g. `<RouterLink to="/" />`. Replaces the default `<a href={backHref}>`; `backHref` still decides whether a link shows. */
  backRender?: ReactElement
  /**
   * @deprecated Use `labels.back`.
   */
  backLabel?: string
  /** Decorative icon above the title, e.g. a lock. */
  icon?: ReactNode
  /** Element of the title. Defaults to h1; use h2 or h3 when the page already has an h1. */
  titleAs?: 'h1' | 'h2' | 'h3'
}

/** "You do not have access" block with an optional way back. */
export function AccessDenied({
  title,
  description,
  onBack,
  backHref,
  backRender,
  backLabel,
  labels: labelOverrides,
  icon,
  titleAs = 'h1',
  className,
  ...props
}: AccessDeniedProps) {
  const l = useLabels('accessDenied', labelOverrides, { back: backLabel })
  if (title === undefined) title = l.title
  if (description === undefined) description = l.description
  return (
    <div {...props} className={cn('flex flex-col items-center gap-3 px-6 py-12 text-center', className)}>
      {icon && (
        <div aria-hidden="true" className="text-fg-muted [&>svg]:size-10">
          {icon}
        </div>
      )}
      <Heading as={titleAs} size="2xl" stop={false}>
        {title}
      </Heading>
      {description && <p className="max-w-md text-sm text-fg-muted">{description}</p>}
      {backHref ? (
        <Button variant="secondary" render={backRender ?? <AppLink href={backHref} />}>
          {l.back}
        </Button>
      ) : (
        onBack && (
          <Button variant="secondary" onClick={onBack}>
            {l.back}
          </Button>
        )
      )}
    </div>
  )
}
