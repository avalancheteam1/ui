'use client'

import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'
import { createContext, useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react'
import { warnOnce } from './internal/dev'
import { popupMotion } from './internal/motion'
import { cn } from './utils'

/** True inside a `Tooltip` trigger; IconButton reads it to skip its own tooltip. */
export const InTooltipContext = createContext(false)

/** Optional: wrap several tooltips so after the first opens the others open instantly. */
export const TooltipProvider = BaseTooltip.Provider

export interface TooltipProps {
  /** Tooltip text. Keep it short; it is not reachable by touch, so never the only way to learn something. */
  content: ReactNode
  /**
   * The element the tooltip describes. Buttons, links and inputs are used as they are. A control that is disabled when the tooltip
   * first renders, a plain element (`span`, `div`) or a `Badge` is wrapped in a `span` that takes the hover and the focus, so the tooltip still opens.
   */
  children: ReactElement<Record<string, unknown>>
  side?: 'top' | 'right' | 'bottom' | 'left'
  align?: 'start' | 'center' | 'end'
  /** Force (`true`) or prevent (`false`) the focusable wrapper. Default: only where the child cannot take focus. */
  wrap?: boolean
  /** Milliseconds before it opens on hover. */
  delay?: number
  className?: string
}

// Elements that take focus themselves.
const FOCUSABLE_TAGS = new Set(['button', 'a', 'input', 'select', 'textarea', 'summary'])

function needsWrapper(child: ReactElement<Record<string, unknown>>) {
  if (child.props.disabled || child.props['aria-disabled'] === true) return true
  if (typeof child.type === 'string') return !FOCUSABLE_TAGS.has(child.type) && child.props.tabIndex === undefined
  return Boolean((child.type as { tooltipWrap?: boolean }).tooltipWrap)
}

/** Tooltip shown on hover and keyboard focus. */
export function Tooltip({ content, children, side = 'top', align = 'center', delay = 300, wrap, className }: TooltipProps) {
  const ref = useRef<HTMLButtonElement>(null)
  // Decided once: a button that is disabled later (or enabled later) must keep its element, or it would lose focus on the change.
  const [wrapped] = useState(() => wrap ?? needsWrapper(children))
  const wrapperFocusable = wrap ?? needsWrapper(children)
  useEffect(() => {
    if (ref.current && ref.current.tabIndex < 0) {
      warnOnce('tooltip-not-focusable', 'Tooltip: the trigger is not focusable, so keyboard users cannot reach the tooltip. Wrap a button, link or input.')
    }
  }, [])
  return (
    // Escape closes the tooltip and must also reach the Dialog/Popover/Menu around the trigger (one key press);
    // Base UI stops propagation of the tooltip's own Escape unless the change event allows it.
    <BaseTooltip.Root onOpenChange={(_open, details) => details.reason === 'escape-key' && details.allowPropagation()}>
      <InTooltipContext value>
        <BaseTooltip.Trigger
          ref={ref}
          delay={delay}
          render={
            wrapped ? (
              // A disabled child gets no pointer events, so the wrapper receives the hover.
              <span tabIndex={wrapperFocusable ? 0 : undefined} className="inline-flex max-w-full rounded-chip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus [&>[disabled]]:pointer-events-none">
                {children}
              </span>
            ) : (
              children
            )
          }
        />
      </InTooltipContext>
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner side={side} align={align} sideOffset={8} className="z-(--t1-z-overlay)">
          <BaseTooltip.Popup
            className={cn(
              popupMotion,
              'max-w-xs rounded-chip border border-border-strong bg-surface-2 px-2.5 py-1.5 text-xs text-fg-strong shadow-card',
              className,
            )}
          >
            {content}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  )
}
