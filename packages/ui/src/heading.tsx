import type { ComponentProps, ReactNode } from 'react'
import { cn } from './utils'

const levels = {
  h1: 'text-4xl leading-tight',
  h2: 'text-3xl leading-tight',
  h3: 'text-2xl leading-snug',
  h4: 'text-xl leading-snug',
}

const sizes = {
  sm: 'text-sm',
  base: 'text-base',
  lg: 'text-lg',
  xl: 'text-xl',
  '2xl': 'text-2xl',
  '3xl': 'text-3xl',
  '4xl': 'text-4xl',
}

export interface HeadingProps extends ComponentProps<'h2'> {
  /** Element to render. Defaults to h2. `p` styles a title that is not a heading in the outline. */
  as?: keyof typeof levels | 'p'
  /** Visual size, independent of the element. Defaults to the size of `as` (h1 4xl, h2 3xl, h3 2xl, h4 xl). */
  size?: keyof typeof sizes
  /** Second, quieter part of a two-tone heading (Kanit Light, muted colour), e.g. `muted="one global network"`. */
  muted?: ReactNode
  /** Large fluid display size for page and section heroes (36px to 60px). */
  display?: boolean
  /** Trailing red full stop (decorative). Defaults to true; skipped automatically when the text already ends in . ? ! or :. */
  stop?: boolean
}

/** Kanit 500 heading with the Team1 red full stop. */
export function Heading({ as: Tag = 'h2', size, stop = true, muted, display = false, className, children, ...props }: HeadingProps) {
  const last = muted ?? children
  const punctuated = typeof last === 'string' && /[.?!:]\s*$/.test(last)
  return (
    <Tag
      {...props}
      className={cn('font-heading font-medium text-balance text-fg-strong', display ? 'text-display' : size ? sizes[size] : Tag === 'p' ? sizes.base : levels[Tag], className)}
    >
      {/* Own keyed element: page translation replaces bare text nodes, which breaks React's next update. */}
      {muted || typeof children === 'string' ? <span key={typeof children === 'string' ? children : undefined}>{children}</span> : children}
      {muted && (
        <>
          {' '}
          <span className="font-light text-fg-muted">{muted}</span>
        </>
      )}
      {stop && !punctuated && (
        <span aria-hidden="true" className="text-accent">
          .
        </span>
      )}
    </Tag>
  )
}
