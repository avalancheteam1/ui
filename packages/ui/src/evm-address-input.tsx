'use client'

import { Check } from 'lucide-react'
import { useState, type ChangeEvent, type ComponentProps, type ReactNode } from 'react'
import { Field } from './field'
import { Input } from './input'
import { useControlled } from './internal/use-controlled'
import { useLabels } from './labels'

const EVM_ADDRESS = /^0x[0-9a-fA-F]{40}$/

export interface EvmAddressInputProps extends Omit<ComponentProps<'input'>, 'size' | 'value' | 'defaultValue' | 'onChange' | 'type'> {
  label?: ReactNode
  description?: ReactNode
  /** Controlled value. */
  value?: string
  defaultValue?: string
  /** Called with the raw text while typing and with the trimmed text on blur. */
  onValueChange?: (value: string) => void
  /** @deprecated Use `onValueChange`. */
  onChange?: (value: string) => void
  /** Overrides the built-in validation message (e.g. a server error). */
  error?: ReactNode
  invalidMessage?: ReactNode
  requiredMessage?: ReactNode
  /** Confirmation shown in place of `description` while the value is a valid address, e.g. "Valid address". */
  validMessage?: ReactNode
}

/** Labelled input for an EVM address (`0x` + 40 hex characters). Trims on blur; validates after the first blur. */
export function EvmAddressInput({
  label,
  description,
  value,
  defaultValue = '',
  onValueChange,
  onChange,
  onBlur,
  error,
  invalidMessage,
  requiredMessage,
  validMessage,
  required,
  disabled,
  className,
  placeholder,
  ...props
}: EvmAddressInputProps) {
  const l = useLabels('evmAddressInput')
  const [touched, setTouched] = useState(false)
  const [current, set] = useControlled(value, defaultValue, (next) => {
    onValueChange?.(next)
    onChange?.(next)
  })

  let message = error
  if (!message && touched) {
    if (current === '') message = required ? (requiredMessage ?? l.required) : undefined
    else if (!EVM_ADDRESS.test(current)) message = invalidMessage ?? l.invalid
  }
  const valid = !message && !!validMessage && EVM_ADDRESS.test(current.trim())

  return (
    <Field
      label={label ?? l.label}
      description={
        valid ? (
          <span className="inline-flex items-center gap-1 text-tone-success">
            <Check aria-hidden="true" className="size-3.5" />
            {validMessage}
          </span>
        ) : (
          description
        )
      }
      name={props.name}
      error={message}
      required={required}
      disabled={disabled}
      className={className}
    >
      <Input
        {...props}
        className="font-mono"
        type="text"
        value={current}
        placeholder={placeholder ?? l.placeholder}
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        onChange={(e: ChangeEvent<HTMLInputElement>) => set(e.target.value)}
        onBlur={(e) => {
          const trimmed = current.trim()
          if (trimmed !== current) set(trimmed)
          setTouched(true)
          onBlur?.(e)
        }}
      />
    </Field>
  )
}
