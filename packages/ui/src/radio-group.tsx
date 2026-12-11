'use client'

import { Radio } from '@base-ui/react/radio'
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group'
import type { ReactNode } from 'react'
import { useFieldGroupProps, useNameCheck } from './field'
import { cn } from './utils'

type GroupBits = Pick<RadioGroupProps, 'value' | 'defaultValue' | 'name' | 'disabled' | 'aria-label'> & { id?: string; 'aria-labelledby'?: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean; required?: boolean }

export interface RadioOption {
  value: string
  label: ReactNode
  description?: ReactNode
  disabled?: boolean
}

export interface RadioGroupProps {
  options: RadioOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  orientation?: 'vertical' | 'horizontal'
  name?: string
  disabled?: boolean
  invalid?: boolean
  'aria-label'?: string
  className?: string
}

/** Plain radio buttons (Base UI). Arrow keys move and select; the whole row is one click target. Inside a Field the Field label names the group. */
export function RadioGroup({ options, onValueChange, orientation = 'vertical', invalid, className, ...own }: RadioGroupProps) {
  const [props] = useFieldGroupProps<GroupBits>({ ...own, 'aria-invalid': invalid || undefined })
  useNameCheck('RadioGroup', !!props['aria-label'] || !!props['aria-labelledby'])
  const { id, ...rest } = props
  return (
    <BaseRadioGroup
      {...rest}
      id={id}
      onValueChange={(v) => onValueChange?.(v as string)}
      className={cn('group flex gap-3', orientation === 'horizontal' ? 'flex-row flex-wrap gap-x-6' : 'flex-col', className)}
    >
      {options.map((o) => (
        <label
          key={o.value}
          className={cn('flex cursor-pointer items-start gap-2 text-sm text-fg', (o.disabled || props.disabled) && 'cursor-not-allowed opacity-50')}
        >
          <Radio.Root
            value={o.value}
            disabled={o.disabled}
            className="mt-0.5 inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-pill border border-input bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus data-checked:border-accent data-disabled:cursor-not-allowed group-aria-invalid:not-data-checked:border-tone-danger"
          >
            <Radio.Indicator className="size-2.5 rounded-pill bg-accent forced-colors:bg-[Highlight]" />
          </Radio.Root>
          <span className="flex flex-col">
            <span>{o.label}</span>
            {o.description && <span className="text-fg-muted">{o.description}</span>}
          </span>
        </label>
      ))}
    </BaseRadioGroup>
  )
}
