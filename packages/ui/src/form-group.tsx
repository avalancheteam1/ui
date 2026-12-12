import { useId, type ComponentProps, type ReactNode } from 'react'
import { cn } from './utils'

export interface FormGroupProps extends Omit<ComponentProps<'fieldset'>, 'children'> {
  /** Group name, rendered as the `<legend>` on the border. */
  legend: ReactNode
  /** Text under the legend that says what the section is for. Linked to the group with `aria-describedby`. */
  description?: ReactNode
  /** `divider` is a heading with a line above instead of a box, for long forms. */
  variant?: 'box' | 'divider'
  /** Shows the required asterisk after the legend (visual only; mark the controls themselves `required`). */
  required?: boolean
  children: ReactNode
}

/** Bordered `<fieldset>` with the legend sitting on the border, for sections of a longer form. `disabled` disables every control inside. */
export function FormGroup({ legend, description, variant = 'box', required = false, className, children, ...props }: FormGroupProps) {
  const id = useId()
  return (
    // min-w-0: a fieldset defaults to min-width: min-content, so long unbreakable content would stretch it past its container.
    <fieldset
      {...props}
      aria-describedby={description ? [props['aria-describedby'], id].filter(Boolean).join(' ') : props['aria-describedby']}
      className={cn('min-w-0 space-y-4', variant === 'box' ? 'rounded-card border border-border p-4' : 'border-t border-border pt-4', className)}
    >
      <legend className={cn('text-sm font-medium text-fg-strong', variant === 'box' ? 'px-1' : 'float-start w-full pb-1 text-base')}>
        {legend}
        {required && (
          <span aria-hidden="true" className="text-fg-accent">
            {' *'}
          </span>
        )}
      </legend>
      {description && (
        <p id={id} className={cn('text-sm text-fg-muted', variant === 'divider' && 'clear-both')}>
          {description}
        </p>
      )}
      {children}
    </fieldset>
  )
}
