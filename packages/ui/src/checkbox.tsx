'use client'

import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox'
import { useId, type ReactNode } from 'react'
import { useFieldGroupProps, useNameCheck } from './field'
import { cn } from './utils'

export interface CheckboxProps extends Omit<BaseCheckbox.Root.Props, 'children'> {
  /** Visible label. Without it the checkbox needs an `aria-label`. */
  label?: ReactNode
  /** Secondary text under the label, linked to the checkbox (`aria-describedby`). Needs `label`. */
  description?: ReactNode
  /** Error message under the label (`role="alert"`); also marks the checkbox invalid. Needs `label`. */
  error?: ReactNode
  /** Marks the checkbox `aria-invalid` and draws the danger border. */
  invalid?: boolean
  /** Class for the wrapping label (when `label` is set); `className` styles the box itself. */
  labelClassName?: string
}

/** Checkbox (Base UI). With `label` the whole row is clickable. */
export function Checkbox({ label, description, error, invalid, className, labelClassName, disabled: disabledProp, ...ownProps }: CheckboxProps) {
  const textId = useId()
  const describedBy = [description ? `${textId}-d` : '', error ? `${textId}-e` : '', ownProps['aria-describedby'] ?? ''].filter(Boolean).join(' ') || undefined
  const [wired] = useFieldGroupProps({ ...ownProps, 'aria-describedby': describedBy, disabled: disabledProp })
  useNameCheck('Checkbox', !!label || !!ownProps['aria-label'] || !!ownProps['aria-labelledby'])
  // With `label` the control keeps the Field's description, error state, required and disabled but not its id or label.
  // Inside a Field the Field label names a checkbox that has no `label` of its own.
  const { disabled, ...props } = label ? { ...wired, id: ownProps.id, 'aria-labelledby': ownProps['aria-labelledby'], 'aria-label': ownProps['aria-label'] } : wired
  const box = (
    <BaseCheckbox.Root
      {...props}
      disabled={disabled}
      aria-invalid={invalid || !!error || props['aria-invalid'] || undefined}
      className={cn(
        'inline-flex size-5 shrink-0 cursor-pointer items-center justify-center align-middle rounded-chip border border-input bg-surface-2 text-accent-fg transition-colors duration-(--t1-duration) ease-t1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus data-checked:border-accent data-checked:bg-accent data-indeterminate:border-accent data-indeterminate:bg-accent forced-colors:data-checked:border-[Highlight] forced-colors:data-checked:bg-[Highlight] forced-colors:data-checked:text-[HighlightText] forced-colors:data-indeterminate:border-[Highlight] forced-colors:data-indeterminate:bg-[Highlight] forced-colors:data-indeterminate:text-[HighlightText] data-disabled:cursor-not-allowed aria-invalid:border-tone-danger',
        !label && 'data-disabled:opacity-50',
        className,
      )}
    >
      <BaseCheckbox.Indicator keepMounted={false} className="flex data-unchecked:hidden">
        <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 fill-none stroke-current stroke-2">
          <path strokeLinecap="round" strokeLinejoin="round" d={props.indeterminate ? 'M3.5 8h9' : 'M3.5 8.5l3 3 6-7'} />
        </svg>
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  )
  if (!label) return box
  const row = (
    <label
      className={cn(
        'inline-flex cursor-pointer gap-2 text-sm text-fg',
        description || error ? 'items-start' : 'items-center',
        disabled && 'cursor-not-allowed opacity-50',
        labelClassName,
      )}
    >
      {box}
      <span>{label}</span>
    </label>
  )
  if (!description && !error) return row
  return (
    <div className="flex flex-col gap-0.5">
      {row}
      {description && (
        <p id={`${textId}-d`} className="ps-7 text-sm text-fg-muted">
          {description}
        </p>
      )}
      {error && (
        <p id={`${textId}-e`} role="alert" className="ps-7 text-sm text-tone-danger">
          {error}
        </p>
      )}
    </div>
  )
}
