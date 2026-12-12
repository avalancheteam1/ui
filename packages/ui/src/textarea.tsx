'use client'

import type { ChangeEvent, ComponentProps } from 'react'
import { controlClasses, useFieldControlProps } from './field'
import { cn } from './utils'

export interface TextareaProps extends ComponentProps<'textarea'> {
  /** Grows with its content (CSS `field-sizing: content`); `rows` is then the minimum height. Browsers without support keep the fixed height. */
  autoResize?: boolean
  /** Monospace text, for code, JSON, a key. */
  mono?: boolean
  /** Alias for `aria-invalid`. */
  invalid?: boolean
  /** Called with the new text alongside `onChange`. */
  onValueChange?: (value: string) => void
}

/** Multi-line text input. Inside a Field it is labelled and wired automatically; standalone it needs `aria-label`. */
export function Textarea({ className, rows = 4, autoResize = false, mono = false, invalid, onChange, onValueChange, ...props }: TextareaProps) {
  return (
    <textarea
      {...useFieldControlProps({
        ...props,
        'aria-invalid': props['aria-invalid'] ?? (invalid || undefined),
        onChange: (e: ChangeEvent<HTMLTextAreaElement>) => {
          onChange?.(e)
          onValueChange?.(e.target.value)
        },
      })}
      rows={rows}
      className={cn(controlClasses, 'min-h-control-lg px-3 py-2 text-sm', autoResize && 'field-sizing-content', mono && 'font-mono', className)}
    />
  )
}
