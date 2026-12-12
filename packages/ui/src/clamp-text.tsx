'use client'

import { useEffect, useId, useRef, useState, type ComponentProps } from 'react'
import { Button } from './button'
import { useLabels, type LabelsOf } from './labels'
import { cn } from './utils'

export interface ClampTextProps extends ComponentProps<'div'> {
  /** Lines shown while collapsed. Default 3. */
  lines?: number
  /** Start expanded. */
  defaultExpanded?: boolean
  labels?: LabelsOf<'clampText'>
}

// Tailwind needs the full class names to find them.
const CLAMPS: Record<number, string> = { 1: 'line-clamp-1', 2: 'line-clamp-2', 3: 'line-clamp-3', 4: 'line-clamp-4', 5: 'line-clamp-5', 6: 'line-clamp-6' }

/** Long text cut to a few lines; the toggle shows only when the text really overflows. */
export function ClampText({ lines = 3, defaultExpanded = false, labels, className, children, ...props }: ClampTextProps) {
  const l = useLabels('clampText', labels)
  const id = useId()
  const ref = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState(defaultExpanded)
  const [overflows, setOverflows] = useState(false)

  // Measured while clamped; once expanded, the last answer stays so the "Show less" button does not vanish.
  useEffect(() => {
    const el = ref.current
    if (!el || expanded) return
    const measure = () => setOverflows(el.scrollHeight > el.clientHeight + 1)
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    observer?.observe(el)
    return () => observer?.disconnect()
  }, [expanded, children, lines])

  return (
    <div className={cn('flex flex-col items-start gap-1', className)}>
      <div {...props} id={id} ref={ref} className={cn('break-words', !expanded && (CLAMPS[Math.min(6, Math.max(1, Math.round(lines)))] ?? 'line-clamp-3'))}>
        {children}
      </div>
      {(overflows || expanded) && (
        <Button variant="ghost" size="sm" aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded((v) => !v)} className="text-fg-muted hover:text-fg-strong">
          {expanded ? l.less : l.more}
        </Button>
      )}
    </div>
  )
}
