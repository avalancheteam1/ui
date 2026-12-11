'use client'

import { Tabs as BaseTabs } from '@base-ui/react/tabs'
import type { ComponentProps } from 'react'
import { cn } from './utils'

/** Tabs root. Compose TabsList (with TabsTab children) and one TabsPanel per tab, matched by `value`. Arrow keys move between tabs. */
export function Tabs({ className, ...props }: ComponentProps<typeof BaseTabs.Root>) {
  return <BaseTabs.Root {...props} className={cn('flex flex-col gap-4', className)} />
}

export function TabsList({ className, ...props }: ComponentProps<typeof BaseTabs.List>) {
  return <BaseTabs.List {...props} className={cn('flex gap-1 overflow-x-auto shadow-[inset_0_-1px_0_var(--t1-border)]', className)} />
}

export function TabsTab({ className, ...props }: ComponentProps<typeof BaseTabs.Tab>) {
  return (
    <BaseTabs.Tab
      {...props}
      className={cn(
        'h-control-sm shrink-0 cursor-pointer border-b-2 border-transparent px-4 text-sm font-medium whitespace-nowrap text-fg-muted transition-colors duration-(--t1-duration) ease-t1 hover:text-fg-strong focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus data-[active]:border-accent data-[active]:text-fg-strong data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
        className,
      )}
    />
  )
}

export function TabsPanel({ className, ...props }: ComponentProps<typeof BaseTabs.Panel>) {
  return (
    <BaseTabs.Panel
      {...props}
      className={cn('text-sm text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus', className)}
    />
  )
}
