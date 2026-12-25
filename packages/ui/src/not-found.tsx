'use client'

import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { Button } from './button'
import { Heading } from './heading'
import { useLabels, type LabelsOf } from './labels'
import { AppLink } from './link-provider'
import { cn } from './utils'

export interface NotFoundProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'notFound'>
  title?: ReactNode
  description?: ReactNode
  /** Back button as a plain button. */
  onBack?: () => void
  /** Back button as a link (`<a href>`). */
  backHref?: string
  /** Custom link element for client-side routing; `backHref` still decides whether a link shows. */
  backRender?: ReactElement
  /**
   * @deprecated Use `labels.back`.
   */
  backLabel?: string
  /** Decorative icon above the title. */
  icon?: ReactNode
  /** Heading level of the title. Defaults to h1. */
  titleAs?: 'h1' | 'h2' | 'h3'
}

/** "Page not found" block with an optional way back. */
export function NotFound({ title, description, onBack, backHref, backRender, backLabel, labels: labelOverrides, icon, titleAs = 'h1', className, ...props }: NotFoundProps) {
  const labels = useLabels('notFound', labelOverrides, { back: backLabel })
  return (
    <div {...props} className={cn('flex flex-col items-center gap-3 px-6 py-12 text-center', className)}>
      {icon && (
        <div aria-hidden="true" className="text-fg-muted [&>svg]:size-10">
          {icon}
        </div>
      )}
      <Heading as={titleAs} size="2xl" stop={false}>
        {title ?? labels.title}
      </Heading>
      {(description ?? labels.description) && <p className="max-w-md text-sm text-fg-muted">{description ?? labels.description}</p>}
      {backHref ? (
        <Button variant="secondary" render={backRender ?? <AppLink href={backHref} />}>
          {labels.back}
        </Button>
      ) : (
        onBack && (
          <Button variant="secondary" onClick={onBack}>
            {labels.back}
          </Button>
        )
      )}
    </div>
  )
}
