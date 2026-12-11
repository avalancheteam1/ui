'use client'

import { useRender } from '@base-ui/react/use-render'
import { ExternalLink } from 'lucide-react'
import { useLabels } from './labels'
import { cn } from './utils'

export interface TextLinkProps extends useRender.ComponentProps<'a'> {
  /** Opens in a new tab with `rel="noopener noreferrer"` and an external-link icon. */
  external?: boolean
  /** Override of the visually hidden "(opens in a new tab)" text. */
  newTabLabel?: string
}

/** Underlined link for running text. Renders `<a>`; pass `render={<RouterLink to="..." />}` for client-side routing. */
export function TextLink({ external = false, newTabLabel, render, className, children, ref, ...rest }: TextLinkProps) {
  const labels = useLabels('textLink', { newTab: newTabLabel })
  return useRender({
    defaultTagName: 'a',
    render,
    ref,
    props: {
      ...(external && { target: '_blank', rel: 'noopener noreferrer' }),
      ...rest,
      className: cn(
        'cursor-pointer rounded-chip text-fg-accent underline underline-offset-2 transition-colors duration-(--t1-duration) ease-t1 hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
        className,
      ),
      children: external ? (
        <>
          {children}
          <ExternalLink aria-hidden="true" className="ml-1 inline size-3.5 align-[-0.1em]" />
          {' '}
          <span className="sr-only">{labels.newTab}</span>
        </>
      ) : (
        children
      ),
    },
  })
}
