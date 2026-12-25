import type { ComponentProps } from 'react'
import { cn } from './utils'

export interface ColorDotProps extends Omit<ComponentProps<'span'>, 'children' | 'color'> {
  /** Any CSS colour from your data (a level, a category, a chapter). Theme tones belong on `Badge`; this is for colours the theme does not know. */
  color: string
  /** Diameter: `sm` 8px, `md` 10px (default), `lg` 12px. */
  size?: 'sm' | 'md' | 'lg'
  /** Names the dot for screen readers. Without it the dot is decorative, so pair it with text that says the same. */
  label?: string
}

const sizes = { sm: 'size-2', md: 'size-2.5', lg: 'size-3' }

/** Round colour marker. A dot carries a data colour, never the meaning alone: give it text next to it or a `label`. */
export function ColorDot({ color, size = 'md', label, className, style, ...props }: ColorDotProps) {
  return (
    <span
      {...props}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ ...style, backgroundColor: color }}
      className={cn('inline-block shrink-0 rounded-full border border-border-strong forced-colors:border-[CanvasText]', sizes[size], className)}
    />
  )
}
