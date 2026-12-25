'use client'

import { ChevronRight } from 'lucide-react'
import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { useLabels, type LabelsOf } from './labels'
import { AppLink } from './link-provider'
import { cn } from './utils'

export interface BreadcrumbItem {
  label: ReactNode
  /** Link target; omit on the last item (the current page). */
  href?: string
}

export interface BreadcrumbsProps extends Omit<ComponentProps<'nav'>, 'children'> {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'breadcrumbs'>
  items: BreadcrumbItem[]
  /** Custom link for client-side routing: return e.g. `<RouterLink to={item.href} {...props} />`. */
  renderLink?: (item: BreadcrumbItem, props: { href: string; className: string; children: ReactNode }) => ReactElement
}

/** Breadcrumb trail. The last item is the current page and not a link. */
export function Breadcrumbs({ items, renderLink, className, 'aria-label': ariaLabel, labels: labelOverrides, ...props }: BreadcrumbsProps) {
  const labels = useLabels('breadcrumbs', labelOverrides, { label: ariaLabel })
  const linkClass = cn('rounded-chip underline-offset-2 hover:text-fg-strong hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus')
  return (
    <nav {...props} aria-label={labels.label} className={className}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-fg-muted">
        {items.map((item, i) => {
          const last = i === items.length - 1
          return (
            <li key={i} className="inline-flex items-center gap-1.5">
              {last || !item.href ? (
                <span aria-current={last ? 'page' : undefined} className={cn(last && 'font-medium text-fg-strong')}>
                  {item.label}
                </span>
              ) : (
                (renderLink ?? ((it, p) => <AppLink {...p} />))(item, { href: item.href, className: linkClass, children: item.label })
              )}
              {!last && <ChevronRight aria-hidden="true" className="size-3.5 shrink-0 rtl:-scale-x-100" />}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
