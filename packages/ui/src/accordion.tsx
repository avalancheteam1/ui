'use client'

import { Accordion as BaseAccordion } from '@base-ui/react/accordion'
import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from './utils'

export interface AccordionProps extends Omit<BaseAccordion.Root.Props, 'render'> {
  /** Allow several items open at once. */
  multiple?: boolean
}

/** Stack of collapsible sections. Put AccordionItem children inside. */
export function Accordion({ className, ...props }: AccordionProps) {
  return <BaseAccordion.Root {...props} className={cn('divide-y divide-border rounded-card border border-border bg-surface', className)} />
}

export interface AccordionItemProps extends Omit<BaseAccordion.Item.Props, 'children' | 'render' | 'title'> {
  /** Trigger text. */
  title: ReactNode
  /** Heading level of the trigger. Defaults to h3. */
  headingLevel?: 'h2' | 'h3' | 'h4'
  /** Buttons beside the trigger (reorder, delete on an editable row). Outside the heading and the trigger button, so they are separate controls; give each an `aria-label`. */
  actions?: ReactNode
  children?: ReactNode
}

/** One section of an Accordion: a button inside a heading, and its panel. */
export function AccordionItem({ title, headingLevel = 'h3', actions, children, className, ...props }: AccordionItemProps) {
  return (
    <BaseAccordion.Item {...props} className={className}>
      <div className={actions ? 'flex items-center hover:bg-surface-hover' : undefined}>
      <BaseAccordion.Header render={headingLevel === 'h2' ? <h2 /> : headingLevel === 'h4' ? <h4 /> : undefined} className="m-0 min-w-0 flex-1">
        <BaseAccordion.Trigger className="group flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-start text-sm font-medium text-fg-strong transition-colors duration-(--t1-duration) ease-t1 hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus focus-visible:-outline-offset-2">
          <span>{title}</span>
          <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-fg-muted transition-transform duration-(--t1-duration) group-data-[panel-open]:rotate-180 motion-reduce:transition-none" />
        </BaseAccordion.Trigger>
      </BaseAccordion.Header>
      {actions && <div className="flex shrink-0 items-center gap-1 pe-3">{actions}</div>}
      </div>
      <BaseAccordion.Panel className="h-(--accordion-panel-height) overflow-hidden text-sm text-fg-muted transition-[height] duration-(--t1-duration) data-[ending-style]:h-0 data-[starting-style]:h-0 motion-reduce:transition-none">
        <div className="px-4 pb-4">{children}</div>
      </BaseAccordion.Panel>
    </BaseAccordion.Item>
  )
}
