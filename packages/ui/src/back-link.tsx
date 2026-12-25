'use client'

import { useRender } from '@base-ui/react/use-render'
import { useLabels, type LabelsOf } from './labels'
import { AppLink } from './link-provider'
import { cn } from './utils'

/** "Back" link. Renders `<a>` (a `<button>` without `href`); pass `render={<RouterLink to="..." />}` for client-side routing. */
export function BackLink({ render, className, children, ref, labels: labelOverrides, ...rest }: useRender.ComponentProps<'a'> & { /** Per-instance strings; override the defaults and the `LabelsProvider`. */ labels?: LabelsOf<'backLink'> }) {
  // No href and no render: a button for in-app navigation without a router.
  const asButton = !render && rest.href === undefined
  const l = useLabels('backLink', labelOverrides)
  return useRender({
    defaultTagName: asButton ? 'button' : 'a',
    render: render ?? (rest.href === undefined ? undefined : <AppLink />),
    ref,
    props: {
      type: asButton ? 'button' : undefined,
      ...rest,
      className: cn(
        'inline-flex w-fit cursor-pointer items-center gap-1 rounded-chip text-sm text-fg-muted transition-colors duration-(--t1-duration) ease-t1 hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
        className,
      ),
      children: (
        <>
          <span aria-hidden="true">&larr;</span>
          <span>{children ?? l.back}</span>
        </>
      ),
    },
  })
}
