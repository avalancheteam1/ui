import { cva, type VariantProps } from 'class-variance-authority'
import { cloneElement, type ComponentProps, type ReactElement } from 'react'
import { cn, textRuns } from './utils'

export const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-pill border border-transparent px-2.5 py-0.5 text-xs font-medium whitespace-nowrap [&>svg]:size-3 [&>svg]:shrink-0',
  {
    variants: {
      tone: {
        neutral: 'bg-tone-neutral-soft text-tone-neutral',
        accent: 'bg-accent-soft text-fg-accent',
        info: 'bg-tone-info-soft text-tone-info',
        success: 'bg-tone-success-soft text-tone-success',
        warning: 'bg-tone-warning-soft text-tone-warning',
        danger: 'bg-tone-danger-soft text-tone-danger',
        // Categorical: categories without meaning (roles, tiers, types). Status stays on the tones above.
        'cat-1': 'bg-tone-cat-1-soft text-tone-cat-1',
        'cat-2': 'bg-tone-cat-2-soft text-tone-cat-2',
        'cat-3': 'bg-tone-cat-3-soft text-tone-cat-3',
        'cat-4': 'bg-tone-cat-4-soft text-tone-cat-4',
        'cat-5': 'bg-tone-cat-5-soft text-tone-cat-5',
        'cat-6': 'bg-tone-cat-6-soft text-tone-cat-6',
        'cat-7': 'bg-tone-cat-7-soft text-tone-cat-7',
        'cat-8': 'bg-tone-cat-8-soft text-tone-cat-8',
      },
      // Listed after tone so `cn` lets the outline background win.
      variant: {
        soft: '',
        outline: 'border-current bg-transparent',
      },
    },
    defaultVariants: { tone: 'neutral', variant: 'soft' },
  },
)

export interface BadgeProps extends ComponentProps<'span'>, VariantProps<typeof badgeVariants> {
  /** Render another element instead of the `span` (a link: `render={<a href="/x" />}`); its own props are kept and it gets the badge classes. */
  render?: ReactElement<{ className?: string }>
}

/** Small status label. Tone: neutral, accent, info, success, warning, danger, or cat-1..cat-8 for categories; variant: soft (tinted fill) or outline. */
export function Badge({ tone, variant, className, render, children, ...props }: BadgeProps) {
  // Own element per text run once text sits next to something else: page translation detaches bare text nodes, which
  // crashes React when a sibling icon toggles. A lone text has no sibling.
  const content = typeof children === 'object' ? textRuns(children) : children
  const classes = cn(badgeVariants({ tone, variant }), className)
  if (render) return cloneElement(render, { ...props, ...(children !== undefined && { children: content }), className: cn(classes, render.props.className) } as Partial<{ className: string }>)
  return <span {...props} className={classes}>{content}</span>
}

// A badge is not interactive: `Tooltip` gives it a focusable wrapper so the tooltip is reachable by keyboard.
Badge.tooltipWrap = true
