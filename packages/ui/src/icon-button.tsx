'use client'

import { use, type ReactNode } from 'react'
import { Button, type ButtonProps } from './button'
import { InTooltipContext, Tooltip } from './tooltip'
import { cn } from './utils'

const iconSizes = {
  // Compact row action (tables, chips, inline copy): 28px, below the control scale on purpose.
  xs: 'size-7 px-0 [&_svg]:size-4',
  sm: 'size-control-sm px-0',
  md: 'size-control-md px-0',
  lg: 'size-control-lg px-0',
}

const tones = {
  neutral: '',
  // Destructive row action (delete, remove): quiet until hovered.
  danger: 'hover:bg-tone-danger-soft hover:text-tone-danger',
}

export type IconButtonProps = Omit<ButtonProps, 'aria-label' | 'size'> & {
  /** `xs` is a compact 28px row action; `sm`/`md`/`lg` match Button. */
  size?: keyof typeof iconSizes
  /** Required: an icon-only button has no visible name. Also shown as the tooltip unless you pass `tooltip`. */
  'aria-label': string
  /** `false` shows no tooltip; a node replaces the `aria-label` text. Skipped inside your own `<Tooltip>`. */
  tooltip?: false | ReactNode
  /** `danger` colours the hover state with the danger tone (use with `variant="ghost"`). */
  tone?: keyof typeof tones
}

/** Square icon-only button. Same variants and sizes as Button. */
export function IconButton({ size = 'md', tone = 'neutral', tooltip, className, children, ...props }: IconButtonProps) {
  const inTooltip = use(InTooltipContext)
  const button = (
    <Button size={size === 'xs' ? 'sm' : size} className={cn(iconSizes[size], tones[tone], className)} {...props}>
      {/* The spinner takes the place of the icon. */}
      {props.loading ? null : children}
    </Button>
  )
  return tooltip === false || inTooltip ? button : <Tooltip content={tooltip ?? props['aria-label']}>{button}</Tooltip>
}
