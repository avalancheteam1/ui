'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState, type ComponentProps } from 'react'
import { IconButton } from './icon-button'
import { useLabels, type LabelsOf } from './labels'
import { cn, isRtl } from './utils'

export interface ScrollRowProps extends ComponentProps<'div'> {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'scrollRow'>
  /** Required: names the scrollable region (it is keyboard-focusable so arrow keys scroll it). */
  'aria-label': string
}

/**
 * Horizontal row of cards that scrolls and snaps, e.g. upcoming events. Give children a
 * width (`w-[78%] sm:w-72`); they snap to the start and never shrink. The scrollbar is hidden;
 * previous/next buttons appear while the row overflows (not on touch screens, where swiping works).
 */
export function ScrollRow({ className, ref, labels: labelOverrides, ...props }: ScrollRowProps) {
  const l = useLabels('scrollRow', labelOverrides)
  const el = useRef<HTMLDivElement | null>(null)
  const [edges, setEdges] = useState<{ prev: boolean; next: boolean } | null>(null)

  useEffect(() => {
    const node = el.current
    if (!node) return
    const update = () => {
      const overflow = node.scrollWidth - node.clientWidth > 1
      // In RTL scrollLeft is 0 at the start and negative after, so use its magnitude.
      const pos = Math.abs(node.scrollLeft)
      setEdges(overflow ? { prev: pos > 1, next: pos + node.clientWidth < node.scrollWidth - 1 } : null)
    }
    update()
    node.addEventListener('scroll', update, { passive: true })
    const ro = new ResizeObserver(update)
    ro.observe(node)
    return () => {
      node.removeEventListener('scroll', update)
      ro.disconnect()
    }
  }, [])

  const scroll = (dir: 1 | -1) =>
    el.current?.scrollBy({
      left: dir * (isRtl(el.current) ? -1 : 1) * el.current.clientWidth * 0.8,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })

  return (
    <div className="flex flex-col gap-2">
      {edges && (
        <div className="flex justify-end gap-1 pointer-coarse:hidden">
          <IconButton variant="ghost" size="sm" aria-label={l.previous} disabled={!edges.prev} onClick={() => scroll(-1)}>
            <ChevronLeft aria-hidden="true" className="size-4 rtl:-scale-x-100" />
          </IconButton>
          <IconButton variant="ghost" size="sm" aria-label={l.next} disabled={!edges.next} onClick={() => scroll(1)}>
            <ChevronRight aria-hidden="true" className="size-4 rtl:-scale-x-100" />
          </IconButton>
        </div>
      )}
      <div
        role="region"
        tabIndex={0}
        {...props}
        ref={(node) => {
          el.current = node
          if (typeof ref === 'function') ref(node)
          else if (ref) ref.current = node
        }}
        className={cn(
          'flex snap-x snap-mandatory gap-4 overflow-x-auto overflow-y-hidden [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus [&::-webkit-scrollbar]:hidden [&>*]:shrink-0 [&>*]:snap-start',
          className,
        )}
      />
    </div>
  )
}
