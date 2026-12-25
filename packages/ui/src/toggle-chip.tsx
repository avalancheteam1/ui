'use client'

import { Toggle, type ToggleProps } from '@base-ui/react/toggle'
import { useRender } from '@base-ui/react/use-render'
import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { AppLink } from './link-provider'
import { cn, textRuns } from './utils'

// Pressed toggle and active link share one look: the link sets `data-pressed` too.
const chip =
  'group inline-flex h-control-sm cursor-pointer items-center gap-2 rounded-pill border border-border-strong bg-surface-2 px-3 text-sm font-medium whitespace-nowrap text-fg transition-colors duration-(--t1-duration) ease-t1 select-none hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50 data-pressed:border-accent data-pressed:bg-accent-soft data-pressed:text-fg-strong forced-colors:data-pressed:border-[Highlight] forced-colors:data-pressed:bg-[Highlight] forced-colors:data-pressed:text-[HighlightText]'

interface ChipOwnProps {
  /** Shows a check mark while pressed or active, so the state does not rely on colour alone. Default true. */
  indicator?: boolean
}

/** Toggle button (`aria-pressed`): no `href` and no `render`. */
export type ToggleChipButtonProps = Omit<ToggleProps<string>, 'render'> &
  ChipOwnProps & { href?: never; render?: never; active?: never }

/** Link chip (`<a href>`, `aria-current` when active): needs `href` or `render`. */
export type ToggleChipLinkProps = useRender.ComponentProps<'a'> &
  ChipOwnProps & {
    /** The link points at the current state: `aria-current="page"`, the pressed look and the check mark. */
    active?: boolean
    pressed?: never
    defaultPressed?: never
    onPressedChange?: never
  } & ({ href: string } | { href?: undefined; render: NonNullable<useRender.ComponentProps<'a'>['render']> })

export type ToggleChipProps = ToggleChipButtonProps | ToggleChipLinkProps

function content(indicator: boolean, children: ReactNode) {
  return (
    <>
      {indicator && <Check aria-hidden="true" className="-ms-0.5 hidden size-3.5 shrink-0 group-data-pressed:block" />}
      {textRuns(children)}
    </>
  )
}

/** Pill-shaped on/off filter chip. A toggle button (`aria-pressed`, `pressed`/`onPressedChange`/`defaultPressed`), or with `href`/`render` a link to the filtered URL (`active` sets `aria-current="page"`). */
export function ToggleChip(props: ToggleChipProps) {
  return props.href !== undefined || props.render ? (
    <ToggleChipLink {...(props as ToggleChipLinkProps)} />
  ) : (
    <ToggleChipButton {...(props as ToggleChipButtonProps)} />
  )
}

function ToggleChipButton({ className, indicator = true, children, ...props }: ToggleChipButtonProps) {
  return (
    <Toggle {...props} className={cn(chip, className as string | undefined)}>
      {content(indicator, children)}
    </Toggle>
  )
}

function ToggleChipLink({ active = false, indicator = true, render, className, children, ref, ...rest }: ToggleChipLinkProps) {
  return useRender({
    defaultTagName: 'a',
    render: render ?? <AppLink />,
    ref,
    props: {
      'aria-current': active ? 'page' : undefined,
      'data-pressed': active ? '' : undefined,
      ...rest,
      className: cn(chip, className),
      children: content(indicator, children),
    },
  })
}
