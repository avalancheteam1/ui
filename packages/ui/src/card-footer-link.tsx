'use client'

import { useRender } from '@base-ui/react/use-render'
import { ArrowRight } from 'lucide-react'
import { AppLink } from './link-provider'
import { cn, textRuns } from './utils'

/** "See all" row at the bottom of a card. Renders `<a>`; pass `render={<RouterLink to="..." />}` for routing. Sized for a default Card (p-6): it bleeds to the card edges. */
export function CardFooterLink({ render, className, children = 'See all', ref, ...rest }: useRender.ComponentProps<'a'>) {
  return useRender({
    defaultTagName: 'a',
    render: render ?? (rest.href === undefined ? undefined : <AppLink />),
    ref,
    props: {
      ...rest,
      className: cn(
        'group/footer-link -mx-6 -mb-6 mt-6 flex cursor-pointer items-center justify-between gap-2 rounded-b-card border-t border-border px-6 py-3 text-sm font-medium text-fg-accent transition-colors duration-(--t1-duration) ease-t1 hover:bg-surface-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
        className,
      ),
      children: (
        <>
          <span className="inline-flex items-center gap-2">{textRuns(children)}</span>
          <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover/footer-link:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover/footer-link:-translate-x-0.5 motion-reduce:transition-none" />
        </>
      ),
    },
  })
}
