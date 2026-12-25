'use client'

import { NumberField } from '@base-ui/react/number-field'
import { Minus, Plus } from 'lucide-react'
import { controlClasses, useFieldControlProps, useFormEdit } from './field'
import { useLabels } from './labels'
import { cn } from './utils'

const sizes = { sm: 'h-control-sm', md: 'h-control-md', lg: 'h-control-lg' }

const stepClasses =
  'inline-flex aspect-square h-full shrink-0 cursor-pointer items-center justify-center text-fg hover:bg-surface-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50'

type FieldBits = { id?: string; name?: string; disabled?: boolean; required?: boolean; 'aria-describedby'?: string; 'aria-invalid'?: boolean }

export interface NumberInputProps {
  value?: number | null
  defaultValue?: number
  onValueChange?: (value: number | null) => void
  min?: number
  max?: number
  step?: number
  size?: keyof typeof sizes
  disabled?: boolean
  invalid?: boolean
  name?: string
  /** `Intl.NumberFormat` options, e.g. `{ style: 'currency', currency: 'EUR' }`. */
  format?: Intl.NumberFormatOptions
  locale?: string
  'aria-label'?: string
  className?: string
  labels?: Partial<{ decrease: string; increase: string }>
}

/** Numeric field with decrement and increment buttons (Base UI NumberField). Inside a Field it is labelled and wired automatically. */
export function NumberInput({ size = 'md', invalid, className, labels: labelOverrides, onValueChange, 'aria-label': ariaLabel, ...props }: NumberInputProps) {
  const labels = useLabels('numberInput', labelOverrides)
  const f = useFieldControlProps({
    name: props.name,
    disabled: props.disabled,
    'aria-invalid': invalid || undefined,
  } as FieldBits)
  const { name: _n, disabled: _d, ...numberProps } = props
  const edit = useFormEdit(props.name, onValueChange)
  void _n
  void _d
  return (
    <NumberField.Root {...numberProps} id={f.id} name={f.name} disabled={f.disabled} required={f.required} onValueChange={(v) => edit(v)}>
      <NumberField.Group
        className={cn(
          controlClasses,
          'flex items-stretch overflow-hidden has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-focus',
          sizes[size],
          className,
        )}
        aria-invalid={f['aria-invalid']}
      >
        <NumberField.Decrement aria-label={labels.decrease} className={cn(stepClasses, 'border-e border-input')}>
          <Minus aria-hidden="true" className="size-4" />
        </NumberField.Decrement>
        <NumberField.Input
          aria-label={ariaLabel}
          aria-describedby={f['aria-describedby']}
          aria-invalid={f['aria-invalid']}
          className="min-w-0 flex-1 bg-transparent px-3 text-center text-sm tabular-nums outline-none"
        />
        <NumberField.Increment aria-label={labels.increase} className={cn(stepClasses, 'border-s border-input')}>
          <Plus aria-hidden="true" className="size-4" />
        </NumberField.Increment>
      </NumberField.Group>
    </NumberField.Root>
  )
}
