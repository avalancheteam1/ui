'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { Button } from './button'
import { useLabels } from './labels'
import { cn } from './utils'

export interface PaginationLabels {
  /** Accessible name of the `<nav>`. */
  navigation: string
  previous: string
  next: string
  /** Accessible name of a page button, e.g. `Page 3`. */
  page: (page: number) => string
  /** Text of the `compact` variant, e.g. `Page 3 of 12` (`pageCount` is undefined when unknown). */
  summary: (page: number, pageCount?: number) => ReactNode
}

export interface PaginationProps extends Omit<ComponentProps<'nav'>, 'onChange'> {
  /** Current page, 1-based. */
  page: number
  /** Total number of pages. Leave out when unknown and pass `hasMore` instead (previous/next only). */
  pageCount?: number
  /** Unknown total: whether a next page exists. */
  hasMore?: boolean
  /** Called on every page click (also alongside `renderLink`). */
  onPageChange?: (page: number) => void
  /**
   * Render page controls as links, e.g. `(p) => <a href={`?page=${p}`} />` or your router's
   * `<Link href=… />`. Disabled previous/next stay buttons.
   */
  renderLink?: (page: number) => ReactElement
  /** `pages` (default): numbered buttons. `compact`: "Page X of Y" with previous/next (also used when `pageCount` is unknown). */
  variant?: 'pages' | 'compact'
  /** Render nothing when `pageCount` is known and <= 1. Default true. */
  hideOnSinglePage?: boolean
  /** Override the English strings. */
  labels?: Partial<PaginationLabels>
}

/** First, last and the neighbours of the current page; `null` marks a gap. */
function windowOf(page: number, last: number): (number | null)[] {
  const pages = [...new Set([1, page - 1, page, page + 1, last])].filter((p) => p >= 1 && p <= last).sort((a, b) => a - b)
  return pages.flatMap((p, i) => (i > 0 && p - pages[i - 1]! > 1 ? [null, p] : [p]))
}

/**
 * Page buttons with previous/next. State lives in the caller: pass `page` and `onPageChange`, or
 * `renderLink` for URL-driven pages. Without `pageCount`, `hasMore` drives the next button.
 */
export function Pagination({
  page,
  pageCount,
  hasMore = false,
  onPageChange,
  renderLink,
  variant = 'pages',
  hideOnSinglePage = true,
  labels,
  className,
  ...props
}: PaginationProps) {
  const t = useLabels('pagination', labels)
  const known = pageCount !== undefined
  const current = known ? Math.min(Math.max(page, 1), Math.max(pageCount, 1)) : Math.max(page, 1)
  if (known && hideOnSinglePage && pageCount <= 1) return null
  const hasNext = known ? current < pageCount : hasMore
  /** Props that make a Button go to `p`: a link when `renderLink` is set and the control is enabled. */
  const to = (p: number, enabled = true) => ({
    render: enabled && renderLink ? renderLink(p) : undefined,
    disabled: !enabled,
    onClick: enabled ? () => onPageChange?.(p) : undefined,
  })
  return (
    <nav aria-label={t.navigation} {...props} className={cn('flex flex-wrap items-center gap-1', className)}>
      {(variant === 'compact' || !known) && <span className="me-2 text-sm text-fg-muted tabular-nums">{t.summary(current, pageCount)}</span>}
      <Button variant="ghost" size="sm" aria-label={t.previous} {...to(current - 1, current > 1)} className="w-control-sm px-0">
        <ChevronLeft aria-hidden="true" className="size-4 rtl:-scale-x-100" />
      </Button>
      {variant === 'pages' &&
        known &&
        windowOf(current, pageCount).map((p, i) =>
          p === null ? (
            <span key={`gap-${i}`} aria-hidden="true" className="px-1 text-sm text-fg-muted">
              …
            </span>
          ) : (
            <Button
              key={p}
              variant={p === current ? 'primary' : 'ghost'}
              size="sm"
              aria-label={t.page(p)}
              aria-current={p === current ? 'page' : undefined}
              {...to(p)}
              className="min-w-control-sm px-2"
            >
              {p}
            </Button>
          ),
        )}
      <Button variant="ghost" size="sm" aria-label={t.next} {...to(current + 1, hasNext)} className="w-control-sm px-0">
        <ChevronRight aria-hidden="true" className="size-4 rtl:-scale-x-100" />
      </Button>
    </nav>
  )
}
