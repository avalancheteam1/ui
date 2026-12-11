'use client'

import { ChevronDown } from 'lucide-react'
import type { ChangeEvent, ComponentProps } from 'react'
import { controlClasses, useFieldControlProps } from './field'
import { cn } from './utils'

const sizes = { sm: 'h-control-sm', md: 'h-control-md', lg: 'h-control-lg' }

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface SelectProps extends Omit<ComponentProps<'select'>, 'size'> {
  size?: keyof typeof sizes
  /** Options to render; an alternative to `<option>` children (rendered after any children, e.g. a placeholder option). */
  options?: readonly SelectOption[]
  /** Leading disabled, hidden empty option shown (muted) while no value is selected. */
  placeholder?: string
  /** Alias for `aria-invalid`. */
  invalid?: boolean
  /** Called with the new value alongside `onChange`. */
  onValueChange?: (value: string) => void
}

/** Native select (`options` or `<option>` children). Inside a Field it is labelled and wired automatically. */
export function Select({
  size = 'md',
  className,
  children,
  options,
  placeholder,
  invalid,
  onChange,
  onValueChange,
  ...props
}: SelectProps) {
  return (
    <span className={cn('relative block w-full', className)}>
      <select
        {...useFieldControlProps({
          ...props,
          defaultValue: props.defaultValue ?? (placeholder !== undefined && props.value === undefined ? '' : undefined),
          'aria-invalid': props['aria-invalid'] ?? (invalid || undefined),
          onChange: (e: ChangeEvent<HTMLSelectElement>) => {
            onChange?.(e)
            onValueChange?.(e.target.value)
          },
        })}
        className={cn(
          controlClasses,
          'cursor-pointer appearance-none pr-10 pl-3 text-sm',
          sizes[size],
          placeholder !== undefined && "[&:has(option[value='']:checked)]:text-fg-muted [&>option]:text-fg-strong",
        )}
      >
        {placeholder !== undefined && (
          <option value="" disabled hidden>
            {placeholder}
          </option>
        )}
        {children}
        {options?.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-fg-muted" />
    </span>
  )
}
