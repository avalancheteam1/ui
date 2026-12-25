'use client'

import { useState } from 'react'
import { FieldReset, useFieldGroupProps, useNameCheck, useFormEdit } from './field'
import { HiddenInput } from './internal/hidden-input'
import { canonicalLocale } from './internal/locale'
import { useControlled } from './internal/use-controlled'
import { Input } from './input'
import { useLabels, useLocale, type LabelsOf } from './labels'
import { Select } from './select'
import { cn } from './utils'

export interface MonthPickerProps {
  /** `YYYY-MM`, or `''` for none. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Earliest and latest year the year field accepts. Defaults 1900 and 2100. */
  minYear?: number
  maxYear?: number
  disabled?: boolean
  invalid?: boolean
  /** Form field name (or from the surrounding `<Field name>`); the `YYYY-MM` value is submitted. */
  name?: string
  /** Names the group. Optional inside a Field, which names it. */
  'aria-label'?: string
  labels?: LabelsOf<'monthPicker'>
  className?: string
}

const VALUE = /^(\d{4})-(\d{2})$/

/** Year and month as one `YYYY-MM` value: a month name list and a year field. The value changes only when both are valid. */
export function MonthPicker({ value: valueProp, defaultValue, onValueChange, minYear = 1900, maxYear = 2100, disabled, invalid, name, labels, className, ...rest }: MonthPickerProps) {
  const l = useLabels('monthPicker', labels)
  const locale = canonicalLocale(useLocale())
  const [value, setValue] = useControlled(valueProp, defaultValue ?? '', useFormEdit(name, onValueChange))
  const [wired] = useFieldGroupProps({ 'aria-label': rest['aria-label'], 'aria-invalid': invalid || undefined, disabled, name })
  const parts = { disabled: wired.disabled, invalid: !!wired['aria-invalid'], required: (wired as { required?: boolean }).required }
  useNameCheck('MonthPicker', !!rest['aria-label'])
  // The half-typed state ("March" and no year yet) lives here; the value changes only when both parts are valid.
  // `at` is the value it was typed over: when the value changes from outside, the half-typed state no longer applies.
  const [typed, setTyped] = useState<{ month: string; year: string; at: string } | null>(null)
  const partial = typed?.at === value ? typed : null
  const m = VALUE.exec(value)
  const month = partial?.month ?? m?.[2] ?? ''
  const year = partial?.year ?? m?.[1] ?? ''

  function update(next: { month: string; year: string }) {
    const y = Number(next.year)
    if (!next.year) {
      // Emptying the year clears the value; a chosen month stays so the user can type the next year.
      setTyped(next.month ? { ...next, at: '' } : null)
      if (value) setValue('')
    } else if (next.month && /^\d{4}$/.test(next.year) && y >= minYear && y <= maxYear) {
      setTyped(null)
      setValue(`${next.year}-${next.month}`)
    } else setTyped({ ...next, at: value })
  }

  const names = new Intl.DateTimeFormat(locale, { month: 'long' })
  return (
    <div
      role="group"
      id={wired.id}
      aria-label={wired['aria-label']}
      aria-labelledby={wired['aria-labelledby']}
      aria-describedby={wired['aria-describedby']}
      className={cn('flex flex-wrap items-center gap-2', className)}
    >
      <FieldReset>
      <Select
        aria-label={l.month}
        className="w-40"
        value={month}
        {...parts}
        placeholder={l.month}
        onValueChange={(v) => update({ month: v, year })}
        options={Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1).padStart(2, '0'), label: names.format(new Date(2024, i, 15)) }))}
      />
      <Input
        type="number"
        inputMode="numeric"
        aria-label={l.year}
        className="w-28"
        min={minYear}
        max={maxYear}
        value={year}
        {...parts}
        placeholder={l.year}
        onValueChange={(v) => update({ month, year: v })}
      />
      </FieldReset>
      <HiddenInput name={wired.name} value={value} disabled={wired.disabled} />
    </div>
  )
}
