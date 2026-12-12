'use client'

import { Popover as BasePopover } from '@base-ui/react/popover'
import type { ComponentProps } from 'react'
import { FieldReset } from './field'
import { Heading } from './heading'
import { popupMotion } from './internal/motion'
import { cn } from './utils'

/** Popover root. Compose with PopoverTrigger and PopoverContent. */
export const Popover = BasePopover.Root

/** Opens the popover. Pass `render={<Button />}` to use another element as the trigger. */
export function PopoverTrigger({ className, ...props }: ComponentProps<typeof BasePopover.Trigger>) {
  return (
    <BasePopover.Trigger
      {...props}
      className={cn(
        'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed',
        className,
      )}
    />
  )
}

export interface PopoverContentProps extends ComponentProps<typeof BasePopover.Popup> {
  side?: 'top' | 'right' | 'bottom' | 'left' | 'inline-start' | 'inline-end'
  align?: 'start' | 'center' | 'end'
  sideOffset?: number
  /** Position against this element instead of the trigger (an element, ref or virtual element), e.g. a text selection. */
  anchor?: ComponentProps<typeof BasePopover.Positioner>['anchor']
}

/** The floating panel (portal, positioner and popup in one). Escape and outside click close it. */
export function PopoverContent({ side = 'bottom', align = 'center', sideOffset = 8, anchor, className, children, ...props }: PopoverContentProps) {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner side={side} align={align} sideOffset={sideOffset} anchor={anchor} className="z-(--t1-z-overlay) outline-none">
        <BasePopover.Popup
          {...props}
          className={cn(
            popupMotion,
            'w-72 max-w-[calc(100vw-2rem)] rounded-card border border-border bg-surface-2 p-4 text-sm text-fg shadow-overlay outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
            className,
          )}
        >
          {/* Context crosses portals: controls in here must not claim the Field around the trigger. */}
          <FieldReset>{children}</FieldReset>
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  )
}

export function PopoverTitle({ className, ...props }: ComponentProps<typeof BasePopover.Title>) {
  return <BasePopover.Title {...props} render={<Heading as="h3" size="base" stop={false} className={typeof className === 'string' ? className : undefined} />} />
}

export function PopoverDescription({ className, ...props }: ComponentProps<typeof BasePopover.Description>) {
  return <BasePopover.Description {...props} className={cn('mt-1 text-fg-muted', className)} />
}

/** Closes the popover. Pass `render={<Button />}` to style it. */
export const PopoverClose = BasePopover.Close
