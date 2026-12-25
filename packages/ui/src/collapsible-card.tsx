'use client'

import { Collapsible } from '@base-ui/react/collapsible'
import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { Card, type CardProps } from './card'
import { textRuns } from './utils'

export interface CollapsibleCardProps extends Omit<CardProps, 'title' | 'render' | 'interactive' | 'padding'> {
  /** Content of the header button; may hold a Badge or a count beside the text. */
  title: ReactNode
  /** Heading level around the header button. Defaults to h3. */
  headingLevel?: 'h2' | 'h3' | 'h4'
  /** Buttons beside the header button (reorder, delete); give each an `aria-label`. */
  actions?: ReactNode
  open?: boolean
  /** Default true. */
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Keep the closed content mounted, so uncontrolled fields inside keep their values. */
  keepMounted?: boolean
}

/** Card whose header opens and closes its content. For a stack of sections in one frame use Accordion. */
export function CollapsibleCard({ title, headingLevel: Tag = 'h3', actions, open, defaultOpen = true, onOpenChange, keepMounted, children, ...props }: CollapsibleCardProps) {
  return (
    <Collapsible.Root open={open} defaultOpen={defaultOpen} onOpenChange={(next) => onOpenChange?.(next)} render={<Card {...props} padding="none" />}>
      <div className="flex items-center gap-1">
        <Tag className="m-0 min-w-0 flex-1">
          <Collapsible.Trigger className="group flex w-full cursor-pointer items-center gap-2 rounded-card px-4 py-3 text-start text-sm font-medium text-fg-strong transition-colors duration-(--t1-duration) ease-t1 hover:bg-surface-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus motion-reduce:transition-none">
            <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-fg-muted transition-transform duration-(--t1-duration) group-data-[panel-open]:rotate-180 motion-reduce:transition-none" />
            {textRuns(title)}
          </Collapsible.Trigger>
        </Tag>
        {actions && <div className="flex shrink-0 items-center gap-1 pe-3">{actions}</div>}
      </div>
      <Collapsible.Panel keepMounted={keepMounted} className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-(--t1-duration) data-[ending-style]:h-0 data-[starting-style]:h-0 motion-reduce:transition-none">
        <div className="px-4 pt-1 pb-4">{children}</div>
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}
