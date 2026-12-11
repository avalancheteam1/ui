'use client'

import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'
import { createContext, useEffect, useRef, type ReactElement, type ReactNode } from 'react'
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
  /** The element the tooltip describes. Must be focusable (button, link, input). */
  children: ReactElement<Record<string, unknown>>
  side?: 'top' | 'right' | 'bottom' | 'left'
  align?: 'start' | 'center' | 'end'
  /** Milliseconds before it opens on hover. */
  delay?: number
  className?: string
}

/** Tooltip shown on hover and keyboard focus. */
export function Tooltip({ content, children, side = 'top', align = 'center', delay = 300, className }: TooltipProps) {
  const ref = useRef<HTMLButtonElement>(null)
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
        <BaseTooltip.Trigger ref={ref} render={children} delay={delay} />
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
