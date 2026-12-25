'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef, type ComponentProps, type ReactElement, type ReactNode } from 'react'
import { Button } from './button'
import { useLabels, useLocale, type LabelsOf } from './labels'
import { cn, formatNumber } from './utils'

export interface PaginationLabels {
  /** Accessible name of the `<nav>`. */
  navigation: string
  previous: string
  next: string
  /** Accessible name of a page button, e.g. `Page 3`. */
  page: (page: number) => string
  /** Text of the `compact` variant, e.g. `Page 3 of 12` (`pageCount` is undefined when unknown). */
  summary: (page: number, pageCount?: number) => ReactNode
  /** Item range when `totalItems` and `pageSize` are set, e.g. `Showing 51–100 of 340`; the numbers come formatted. */
  range: (from: string, to: string, total: string) => string
  /** Shown instead of the range when `totalItems` is 0. */
  noItems: string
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
  /** Total number of items. With `pageSize`, shows an item range such as "Showing 51–100 of 340". */
  totalItems?: number
  /** Items per page, for the item range. */
  pageSize?: number
  /** Render nothing when `pageCount` is known and <= 1. Default true. */
  hideOnSinglePage?: boolean
  /** Override the English strings. */
  labels?: LabelsOf<'pagination'>
}

/** First, last and the neighbours of the current page; `null` marks a gap. */
function windowOf(page: number, last: number): (number | null)[] {
  const pages = [...new Set([1, page - 1, page, page + 1, last])].filter((p) => p >= 1 && p <= last).sort((a, b) => a - b)
  return pages.flatMap((p, i) => (i > 0 && p - pages[i - 1]! > 1 ? [null, p] : [p]))
}

/** `[from, to, total]` of the items on `page`, clamped to the last page; undefined for missing or invalid input. */
function itemRange(page: number, totalItems?: number, pageSize?: number): [number, number, number] | undefined {
  if (!Number.isFinite(totalItems) || !Number.isFinite(pageSize) || totalItems! < 0 || pageSize! < 1) return undefined
  const total = Math.floor(totalItems!)
  const size = Math.floor(pageSize!)
  if (total === 0) return [0, 0, 0]
  const p = Math.min(Number.isFinite(page) ? Math.max(Math.floor(page), 1) : 1, Math.ceil(total / size))
  return [(p - 1) * size + 1, Math.min(p * size, total), total]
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
  totalItems,
  pageSize,
  labels,
  className,
  ...props
}: PaginationProps) {
  const t = useLabels('pagination', labels)
  const locale = useLocale()
  const known = pageCount !== undefined
  const current = known ? Math.min(Math.max(page, 1), Math.max(pageCount, 1)) : Math.max(page, 1)
  const range = itemRange(current, totalItems, pageSize)
  const fmt = (n: number) => formatNumber(n, { locale })
  const rangeText = range && (range[2] === 0 ? t.noItems : t.range(fmt(range[0]), fmt(range[1]), fmt(range[2])))
  const hasPrevious = current > 1
  const hasNext = known ? current < pageCount : hasMore
  const previous = useRef<HTMLButtonElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const focused = useRef<'previous' | 'next' | null>(null)
  // With `renderLink` the link at an end turns into a button: a new element, so the focus has to move to it.
  useEffect(() => {
    if (!focused.current || document.activeElement !== document.body) return
    ;(focused.current === 'previous' ? previous : next).current?.focus()
  }, [hasPrevious, hasNext])
  if (known && hideOnSinglePage && pageCount <= 1) {
    // No controls to show, but the item range ("Showing 1–30 of 30", "No items") still informs.
    return rangeText ? <p {...(props as ComponentProps<'p'>)} className={cn('text-sm text-fg-muted tabular-nums', className)}>{rangeText}</p> : null
  }
  /** Props that make a Button go to `p`: a link when `renderLink` is set and the control is enabled. */
  const to = (p: number, enabled = true) => ({
    render: enabled && renderLink ? renderLink(p) : undefined,
    // Not `disabled`: reaching the first or last page would drop the focus.
    'aria-disabled': enabled ? undefined : true,
    onClick: enabled ? () => onPageChange?.(p) : undefined,
  })
  return (
    <nav aria-label={t.navigation} {...props} className={cn('flex flex-wrap items-center gap-1', className)}>
      {rangeText && (
        <span key={rangeText} className="me-2 text-sm text-fg-muted tabular-nums">
          {rangeText}
        </span>
      )}
      {(variant === 'compact' || !known) && <span key={`${current}/${pageCount ?? ''}`} className="me-2 text-sm text-fg-muted tabular-nums">{t.summary(current, pageCount)}</span>}
      <Button variant="ghost" size="sm" aria-label={t.previous} {...to(current - 1, hasPrevious)} ref={previous} onFocus={() => { focused.current = 'previous' }} onBlur={() => { focused.current = null }} className="w-control-sm px-0">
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
      <Button variant="ghost" size="sm" aria-label={t.next} {...to(current + 1, hasNext)} ref={next} onFocus={() => { focused.current = 'next' }} onBlur={() => { focused.current = null }} className="w-control-sm px-0">
        <ChevronRight aria-hidden="true" className="size-4 rtl:-scale-x-100" />
      </Button>
    </nav>
  )
}
