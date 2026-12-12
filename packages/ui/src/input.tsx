'use client'

import type { ChangeEvent, ComponentProps, ReactNode } from 'react'
import { controlClasses, useFieldControlProps } from './field'
import { useLabels, type LabelsOf } from './labels'
import { cn } from './utils'

const sizes = { sm: 'h-control-sm', md: 'h-control-md', lg: 'h-control-lg' }

export interface InputProps extends Omit<ComponentProps<'input'>, 'size'> {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'input'>
  size?: keyof typeof sizes
  /** Icon or short text inside the start of the field (decorative unless the node is interactive). */
  leading?: ReactNode
  /** Icon or short text inside the end of the field (decorative unless the node is interactive). */
  trailing?: ReactNode
  /** Classes for the `<input>` itself (text alignment, font). `className` always styles the outermost element: the `<input>` without `leading`/`trailing`, the wrapper with them. */
  inputClassName?: string
  /** Alias for `aria-invalid`. */
  invalid?: boolean
  /** Called with the new text alongside `onChange`. */
  onValueChange?: (value: string) => void
}

/**
 * Text input. Inside a Field it is labelled and wired automatically; standalone it needs `aria-label`.
 * `type` `email`, `url` and `tel` bring sensible autofill and keyboard attributes; own props win.
 */
export function Input({ size = 'md', className, inputClassName, leading, trailing, invalid, onChange, onValueChange, labels: labelOverrides, ...rest }: InputProps) {
  const l = useLabels('input', labelOverrides)
  const preset: ComponentProps<'input'> =
    rest.type === 'email'
      ? {
          autoComplete: 'email',
          inputMode: 'email',
          spellCheck: false,
          autoCapitalize: 'none',
          placeholder: l.emailPlaceholder,
        }
      : rest.type === 'url'
        ? {
            inputMode: 'url',
            spellCheck: false,
            autoCapitalize: 'none',
            placeholder: l.urlPlaceholder,
          }
        : rest.type === 'tel'
          ? { autoComplete: 'tel', inputMode: 'tel' }
          : {}
  const own = Object.fromEntries(Object.entries(rest).filter(([, v]) => v !== undefined))
  const wired = useFieldControlProps({
    ...preset,
    ...own,
    'aria-invalid': rest['aria-invalid'] ?? (invalid || undefined),
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      onChange?.(e)
      onValueChange?.(e.target.value)
    },
  } as ComponentProps<'input'>)
  const adorned = leading || trailing
  if (!adorned) return <input {...wired} className={cn(controlClasses, 'px-3 text-sm', sizes[size], className, inputClassName)} />
  const slot = 'flex shrink-0 items-center text-fg-muted [&_svg]:size-4'
  return (
    // The wrapper is the visible control; clicking an adornment focuses the input (pointer convenience, the input is the keyboard target).
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <span
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest('button,a,input')) e.currentTarget.querySelector('input')?.focus()
      }}
      className={cn(
        'flex w-full items-center gap-2 rounded-control border border-input bg-surface-2 px-3 text-sm text-fg-strong has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-focus has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50 has-[[aria-invalid=true]]:border-tone-danger',
        sizes[size],
        className,
      )}
    >
      {leading && <span className={slot}>{leading}</span>}
      <input
        {...wired}
        className={cn('h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-fg-muted disabled:cursor-not-allowed', inputClassName)}
      />
      {trailing && <span className={slot}>{trailing}</span>}
    </span>
  )
}
