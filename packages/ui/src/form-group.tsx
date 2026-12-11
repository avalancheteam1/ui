import type { ComponentProps, ReactNode } from 'react'
import { cn } from './utils'

export interface FormGroupProps extends Omit<ComponentProps<'fieldset'>, 'children'> {
  /** Group name, rendered as the `<legend>` on the border. */
  legend: ReactNode
  /** Shows the required asterisk after the legend (visual only; mark the controls themselves `required`). */
  required?: boolean
  children: ReactNode
}

/** Bordered `<fieldset>` with the legend sitting on the border, for sections of a longer form. `disabled` disables every control inside. */
export function FormGroup({ legend, required = false, className, children, ...props }: FormGroupProps) {
  return (
    // min-w-0: a fieldset defaults to min-width: min-content, so long unbreakable content would stretch it past its container.
    <fieldset {...props} className={cn('min-w-0 space-y-4 rounded-card border border-border p-4', className)}>
      <legend className="px-1 text-sm font-medium text-fg-strong">
        {legend}
        {required && (
          <span aria-hidden="true" className="text-fg-accent">
            {' *'}
          </span>
        )}
      </legend>
      {children}
    </fieldset>
  )
}
