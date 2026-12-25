'use client'

import { useRender } from '@base-ui/react/use-render'
import type { ComponentProps } from 'react'
import { AppLink } from './link-provider'
import { cn } from './utils'

export interface NavTabsProps extends ComponentProps<'nav'> {
  /** Accessible name of the navigation landmark. */
  'aria-label': string
}

/** Tab-styled navigation between pages. Put NavTab links inside. */
export function NavTabs({ className, ...props }: NavTabsProps) {
  return (
    <nav {...props} className={cn('flex gap-1 overflow-x-auto shadow-[inset_0_-1px_0_var(--t1-border)]', className)} />
  )
}

export interface NavTabProps extends useRender.ComponentProps<'a'> {
  /** Marks the current page: `aria-current="page"` and the active style. */
  active?: boolean
}

/** One link in NavTabs. Renders `<a>` (a `<button>` without `href`); pass `render={<RouterLink to="..." />}` for client-side routing. */
export function NavTab({ active = false, render, className, ref, ...rest }: NavTabProps) {
  // No href and no render: a button for in-app navigation without a router.
  const asButton = !render && rest.href === undefined
  return useRender({
    defaultTagName: asButton ? 'button' : 'a',
    render: render ?? (rest.href === undefined ? undefined : <AppLink />),
    ref,
    props: {
      type: asButton ? 'button' : undefined,
      'aria-current': active ? 'page' : undefined,
      ...rest,
      className: cn(
        'relative inline-flex h-control-sm shrink-0 cursor-pointer items-center border-b-2 border-transparent px-4 text-sm font-medium whitespace-nowrap text-fg-muted transition-colors duration-(--t1-duration) ease-t1 hover:text-fg-strong focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus aria-[current=page]:border-accent aria-[current=page]:text-fg-strong',
        className,
      ),
    },
  })
}
