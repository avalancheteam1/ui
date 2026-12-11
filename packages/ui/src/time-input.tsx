'use client'

import type { ChangeEvent, ComponentProps } from 'react'
import { controlClasses, useFieldControlProps } from './field'
import { cn } from './utils'

const sizes = { sm: 'h-control-sm', md: 'h-control-md', lg: 'h-control-lg' }

export interface TimeInputProps extends Omit<ComponentProps<'input'>, 'size' | 'type' | 'value' | 'defaultValue'> {
  size?: keyof typeof sizes
  /** `'HH:MM'` (24-hour, as the native input reports it), or `''` for no time. */
  value?: string
  defaultValue?: string
  /** Called with `'HH:MM'` (`''` while incomplete or cleared). */
  onValueChange?: (value: string) => void
  /** Alias for `aria-invalid`. */
  invalid?: boolean
}

/** Native `<input type="time">` in the library control look. Inside a Field it is labelled and wired automatically. */
export function TimeInput({ size = 'md', className, invalid, onChange, onValueChange, ...rest }: TimeInputProps) {
  const wired = useFieldControlProps({
    ...rest,
    'aria-invalid': rest['aria-invalid'] ?? (invalid || undefined),
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      onChange?.(e)
      onValueChange?.(e.target.value)
    },
  })
  return <input {...wired} type="time" className={cn(controlClasses, 'px-3 text-sm', sizes[size], className)} />
}
