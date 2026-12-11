import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from './utils'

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

export interface BadgeProps extends ComponentProps<'span'>, VariantProps<typeof badgeVariants> {}

/** Small status label. Tone: neutral, accent, info, success, warning or danger; variant: soft (tinted fill) or outline. */
export function Badge({ tone, variant, className, ...props }: BadgeProps) {
  return <span {...props} className={cn(badgeVariants({ tone, variant }), className)} />
}
