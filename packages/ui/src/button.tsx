'use client'

import { useRender } from '@base-ui/react/use-render'
import { cva, type VariantProps } from 'class-variance-authority'
import { Children, type MouseEvent, type ReactNode } from 'react'
import { cn } from './utils'

export const buttonVariants = cva(
  'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-button font-semibold whitespace-nowrap transition-colors duration-(--t1-duration) ease-t1 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-accent text-accent-fg hover:bg-accent-hover active:bg-accent-active',
        // Red outline: the second action next to a primary. Border and text share the text red
        // (fg-accent), which has AA on every surface; the fill red (accent) does not as text.
        secondary: 'border border-fg-accent text-fg-accent hover:bg-accent-soft',
        // Neutral outline for controls that show a value or steer a view (picker triggers, zoom), not actions.
        outline: 'border border-border-strong bg-surface-subtle text-fg-strong hover:bg-surface-hover',
        // High-contrast call to action on dark imagery: white on dark, dark on light.
        inverse: 'bg-fg-strong text-background hover:opacity-90',
        ghost: 'text-fg hover:bg-surface-hover',
        // Destructive action: the orange-red danger tone, not a shade of Ava Red, so Delete never
        // reads as the primary. Same recipe as success/warning; page-background text has AA on it.
        danger: 'bg-tone-danger text-background hover:opacity-90 active:opacity-80',
        // Filled tone actions: approve, flag. Text uses the page background, which has AA on both fills.
        success: 'bg-tone-success text-background hover:opacity-90 active:opacity-80',
        warning: 'bg-tone-warning text-background hover:opacity-90 active:opacity-80',
        // Underlined by default: colour alone is not a link cue. Hover thickens the line.
        link: 'text-fg-accent underline underline-offset-4 hover:decoration-2',
        // Custom-shaped clickable area (card, logo, tile): shape comes from className; keeps type, cursor, focus ring, disabled.
        plain: 'rounded-none font-normal',
      },
      size: {
        sm: 'h-control-sm px-3 text-sm',
        md: 'h-control-md px-4 text-sm',
        lg: 'h-control-lg px-6 text-base',
      },
    },
    // Links flow with text: no fixed height or padding.
    compoundVariants: [{ variant: 'link', className: 'h-auto px-0' }],
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export interface ButtonProps extends useRender.ComponentProps<'button'>, VariantProps<typeof buttonVariants> {
  /** Shows a spinner, sets `aria-busy` and disables the button. */
  loading?: boolean
}

/** Button. Pass `render={<a href="..." />}` (or a router link) to render another element. */
export function Button({
  variant,
  size,
  loading = false,
  disabled,
  render,
  className,
  children,
  onClick,
  ref,
  ...rest
}: ButtonProps) {
  const inactive = loading || !!disabled
  return useRender({
    defaultTagName: 'button',
    render,
    ref,
    props: {
      // `type` and `disabled` are button-only; other elements get aria-disabled instead.
      type: render ? undefined : 'button',
      disabled: render ? undefined : inactive,
      'aria-disabled': render && inactive ? true : undefined,
      'aria-busy': loading ? true : undefined,
      ...rest,
      // `plain` takes no size: its shape comes from className.
      className: cn(buttonVariants({ variant, size: variant === 'plain' ? null : size }), className),
      onClick: (event: MouseEvent<HTMLButtonElement>) => {
        if (inactive) return event.preventDefault()
        onClick?.(event)
      },
      children: (
        <>
          {loading && (
            <span
              aria-hidden="true"
              className="size-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
            />
          )}
          {/* Own keyed element per text run: page translation detaches bare text nodes, which crashes React when the spinner toggles. */}
          {textRuns(children)}
        </>
      ),
    },
  })
}

const isText = (c: ReactNode): c is string | number => typeof c === 'string' || typeof c === 'number'

/** Joins each run of consecutive string/number children into one span (one flex item, like CSS does); whitespace-only runs are dropped. */
export function textRuns(children: ReactNode): ReactNode[] {
  const out: ReactNode[] = []
  let run = ''
  const flush = () => {
    if (run.trim()) out.push(<span key={run}>{run}</span>)
    run = ''
  }
  Children.toArray(children).forEach( (c) => {
    if (isText(c)) run += c
    else {
      flush()
      out.push(c)
    }
  })
  flush()
  return out
}
