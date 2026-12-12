'use client'

import { Toggle, type ToggleProps } from '@base-ui/react/toggle'
import { Check } from 'lucide-react'
import { textRuns } from './button'
import { cn } from './utils'

export type ToggleChipProps = Omit<ToggleProps<string>, 'render'> & {
  /** Shows a check mark while pressed, so the state does not rely on colour alone. Default true. */
  indicator?: boolean
}

/** Pill-shaped on/off filter chip (`aria-pressed`). Controlled via `pressed`/`onPressedChange` or uncontrolled via `defaultPressed`. */
export function ToggleChip({ className, indicator = true, children, ...props }: ToggleChipProps) {
  return (
    <Toggle
      {...props}
      className={cn(
        'group inline-flex h-control-sm cursor-pointer items-center gap-2 rounded-pill border border-border-strong bg-surface-2 px-3 text-sm font-medium whitespace-nowrap text-fg transition-colors duration-(--t1-duration) ease-t1 select-none hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50 data-pressed:border-accent data-pressed:bg-accent-soft data-pressed:text-fg-strong forced-colors:data-pressed:border-[Highlight] forced-colors:data-pressed:bg-[Highlight] forced-colors:data-pressed:text-[HighlightText]',
        className as string | undefined,
      )}
    >
      {indicator && <Check aria-hidden="true" className="-ms-0.5 hidden size-3.5 shrink-0 group-data-pressed:block" />}
      {textRuns(children)}
    </Toggle>
  )
}
