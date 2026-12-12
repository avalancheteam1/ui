'use client'

import { Switch as BaseSwitch } from '@base-ui/react/switch'
import type { ReactNode } from 'react'
import { useFieldGroupProps, useNameCheck } from './field'
import { cn } from './utils'

export interface SwitchProps extends Omit<BaseSwitch.Root.Props, 'children'> {
  /** Visible label. Without it the switch needs an `aria-label`. */
  label?: ReactNode
  labelClassName?: string
  /** Marks the switch `aria-invalid`. */
  invalid?: boolean
}

/** On/off switch (Base UI). With `label` the whole row is clickable. */
export function Switch({ label, invalid, className, labelClassName, disabled: disabledProp, ...ownProps }: SwitchProps) {
  const [wired] = useFieldGroupProps({ ...ownProps, disabled: disabledProp })
  useNameCheck('Switch', !!label || !!ownProps['aria-label'] || !!ownProps['aria-labelledby'])
  // With `label` the control keeps the Field's description, error state, required and disabled but not its id or label.
  // Inside a Field the Field label names a switch that has no `label` of its own.
  const { disabled, ...props } = label ? { ...wired, id: ownProps.id, 'aria-labelledby': ownProps['aria-labelledby'], 'aria-label': ownProps['aria-label'] } : wired
  const control = (
    <BaseSwitch.Root
      {...props}
      disabled={disabled}
      aria-invalid={invalid || props['aria-invalid'] || undefined}
      className={cn(
        'inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-input bg-surface-hover p-0.5 transition-colors duration-(--t1-duration) ease-t1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus data-checked:border-accent data-checked:bg-accent forced-colors:border-[ButtonText] forced-colors:data-checked:border-[Highlight] forced-colors:data-checked:bg-[Highlight] data-disabled:cursor-not-allowed',
        !label && 'data-disabled:opacity-50',
        className,
      )}
    >
      <BaseSwitch.Thumb className="size-4 rounded-full bg-fg-strong transition-transform duration-(--t1-duration) ease-t1 data-checked:translate-x-5 rtl:data-checked:-translate-x-5 data-checked:bg-accent-fg forced-colors:bg-[ButtonText] forced-colors:data-checked:bg-[HighlightText] motion-reduce:transition-none" />
    </BaseSwitch.Root>
  )
  if (!label) return control
  return (
    <label
      className={cn(
        'inline-flex cursor-pointer items-center gap-3 text-sm text-fg',
        disabled && 'cursor-not-allowed opacity-50',
        labelClassName,
      )}
    >
      {control}
      <span>{label}</span>
    </label>
  )
}
