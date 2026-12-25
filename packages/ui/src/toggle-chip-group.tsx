'use client'

import { ToggleGroup } from '@base-ui/react/toggle-group'
import type { ReactNode } from 'react'
import { HiddenInput } from './internal/hidden-input'
import { useFieldGroupProps, useNameCheck, useFormEdit } from './field'
import { useControlled } from './internal/use-controlled'
import { ToggleChip } from './toggle-chip'
import { cn } from './utils'


export interface ToggleChipGroupOption {
  value: string
  label: ReactNode
  disabled?: boolean
}

export interface ToggleChipGroupProps {
  /** Plain strings are both value and label. */
  options: readonly (string | ToggleChipGroupOption)[]
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  /** Accessible name of the group, e.g. "Interests". Optional inside a Field, which names it. */
  'aria-label'?: string
  /** Also show selected values missing from `options` (e.g. legacy free text) as pressed chips that toggle off. */
  showUnlisted?: boolean
  disabled?: boolean
  /** Form field name (or from the surrounding `<Field name>`); one entry per selected value is submitted. */
  name?: string
  className?: string
}

/** Multi-select over a string array as wrapping toggle chips (Base UI ToggleGroup: arrow keys move between chips). */
export function ToggleChipGroup({
  options,
  value,
  defaultValue = [],
  onValueChange,
  showUnlisted = false,
  disabled,
  name,
  className,
  'aria-label': ariaLabel,
}: ToggleChipGroupProps) {
  const [current, setCurrent] = useControlled(value, defaultValue, useFormEdit(name, onValueChange))
  const [wired] = useFieldGroupProps({ 'aria-label': ariaLabel, disabled, name })
  useNameCheck('ToggleChipGroup', !!ariaLabel)
  const opts = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o))
  const unlisted = showUnlisted ? current.filter((v) => !opts.some((o) => o.value === v)) : []
  return (
    <ToggleGroup
      multiple
      id={wired.id}
      aria-label={wired['aria-label']}
      aria-labelledby={wired['aria-labelledby']}
      aria-describedby={wired['aria-describedby']}
      aria-invalid={wired['aria-invalid']}
      value={current}
      onValueChange={setCurrent}
      disabled={wired.disabled}
      className={cn('flex flex-wrap gap-2', className)}
    >
      {[...opts, ...unlisted.map((v) => ({ value: v, label: v, disabled: false, raw: true }))].map((o) => (
        <ToggleChip key={o.value} value={o.value} disabled={o.disabled} translate={'raw' in o ? 'no' : undefined}>
          {o.label}
        </ToggleChip>
      ))}
      <HiddenInput name={wired.name} value={current} disabled={wired.disabled} />
    </ToggleGroup>
  )
}
