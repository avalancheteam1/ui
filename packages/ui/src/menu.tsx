'use client'

import { Menu as BaseMenu } from '@base-ui/react/menu'
import { Check, ChevronRight, Circle } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { popupMotion } from './internal/motion'
import { AppLink } from './link-provider'
import { cn } from './utils'

/** Dropdown menu root. Compose with MenuTrigger and MenuContent; arrow keys, Home/End and typeahead come from Base UI. */
export const Menu = BaseMenu.Root

/** Opens the menu. Pass `render={<Button />}` to use another element as the trigger. */
export function MenuTrigger({ className, ...props }: ComponentProps<typeof BaseMenu.Trigger>) {
  return (
    <BaseMenu.Trigger
      {...props}
      className={cn(
        'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed',
        className,
      )}
    />
  )
}

export interface MenuContentProps extends ComponentProps<typeof BaseMenu.Popup> {
  side?: 'top' | 'right' | 'bottom' | 'left' | 'inline-start' | 'inline-end'
  align?: 'start' | 'center' | 'end'
  sideOffset?: number
  /** Rendered under the popup, outside `role="menu"` (which may only own items): e.g. an error `role="alert"`. */
  after?: ReactNode
}

/** The floating panel (portal, positioner and popup in one). Put MenuItem children inside. */
export function MenuContent({ side = 'bottom', align = 'start', sideOffset = 6, after, className, ...props }: MenuContentProps) {
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner side={side} align={align} sideOffset={sideOffset} className="z-(--t1-z-overlay) flex flex-col gap-1 outline-none">
        <BaseMenu.Popup
          {...props}
          className={cn(
            popupMotion,
            'max-h-(--available-height) min-w-44 overflow-y-auto rounded-control border border-border bg-surface-2 p-1 text-sm text-fg shadow-overlay outline-none',
            className,
          )}
        />
        {after}
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  )
}

const itemClasses =
  'flex min-h-control-sm w-full cursor-pointer items-center gap-2 rounded-chip px-3 py-1.5 text-start outline-none select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[highlighted]:bg-surface-hover data-[highlighted]:text-fg-strong focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus'

const toneClasses = { default: '', danger: 'text-tone-danger data-[highlighted]:bg-tone-danger-soft data-[highlighted]:text-tone-danger' }

export interface MenuItemProps extends ComponentProps<typeof BaseMenu.Item> {
  tone?: keyof typeof toneClasses
}

/** Action item. `tone="danger"` for destructive actions. */
export function MenuItem({ tone = 'default', className, ...props }: MenuItemProps) {
  return <BaseMenu.Item {...props} className={cn(itemClasses, toneClasses[tone], className)} />
}

/** Navigation item rendered as a link (`<a>`; use `render` for a router link). */
export function MenuLinkItem({ className, ...props }: ComponentProps<typeof BaseMenu.LinkItem>) {
  return <BaseMenu.LinkItem render={props.href === undefined ? undefined : <AppLink />} {...props} className={cn(itemClasses, className)} />
}

/** Toggleable item with a check mark when checked. */
export function MenuCheckboxItem({ className, children, ...props }: ComponentProps<typeof BaseMenu.CheckboxItem>) {
  return (
    <BaseMenu.CheckboxItem {...props} className={cn(itemClasses, className)}>
      <span className="flex size-4 shrink-0 items-center justify-center">
        <BaseMenu.CheckboxItemIndicator>
          <Check aria-hidden="true" className="size-4" />
        </BaseMenu.CheckboxItemIndicator>
      </span>
      {children}
    </BaseMenu.CheckboxItem>
  )
}

/** Single-choice group: `value`, `defaultValue`, `onValueChange`. Put MenuRadioItem children inside. */
export const MenuRadioGroup = BaseMenu.RadioGroup

/** Option of a MenuRadioGroup, with a dot when selected. */
export function MenuRadioItem({ className, children, ...props }: ComponentProps<typeof BaseMenu.RadioItem>) {
  return (
    <BaseMenu.RadioItem {...props} className={cn(itemClasses, className)}>
      <span className="flex size-4 shrink-0 items-center justify-center">
        <BaseMenu.RadioItemIndicator>
          <Circle aria-hidden="true" className="size-2 fill-current" />
        </BaseMenu.RadioItemIndicator>
      </span>
      {children}
    </BaseMenu.RadioItem>
  )
}

/** Nested menu root: `<MenuSubmenu><MenuSubmenuTrigger>More</MenuSubmenuTrigger><MenuContent side="inline-end">...</MenuContent></MenuSubmenu>`. */
export const MenuSubmenu = BaseMenu.SubmenuRoot

/** Item that opens a submenu (hover, click, ArrowRight). */
export function MenuSubmenuTrigger({ className, children, ...props }: ComponentProps<typeof BaseMenu.SubmenuTrigger>) {
  return (
    <BaseMenu.SubmenuTrigger {...props} className={cn(itemClasses, 'data-[popup-open]:bg-surface-hover', className)}>
      {children}
      <ChevronRight aria-hidden="true" className="ms-auto size-4 text-fg-muted rtl:-scale-x-100" />
    </BaseMenu.SubmenuTrigger>
  )
}

/** Thin divider between item groups. */
export function MenuSeparator({ className, ...props }: ComponentProps<typeof BaseMenu.Separator>) {
  return <BaseMenu.Separator {...props} className={cn('my-1 h-px bg-border', className)} />
}

/** Labelled group of items: `<MenuGroup><MenuLabel>Account</MenuLabel>...</MenuGroup>`. */
export const MenuGroup = BaseMenu.Group

export function MenuLabel({ className, ...props }: ComponentProps<typeof BaseMenu.GroupLabel>) {
  return <BaseMenu.GroupLabel {...props} className={cn('px-3 py-1.5 text-xs font-medium text-fg-muted', className)} />
}
