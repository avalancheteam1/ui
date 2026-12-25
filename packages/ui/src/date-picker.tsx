'use client'

import { canonicalLocale } from './internal/locale'
import { useRef, useState } from 'react'
import { Button } from './button'
import { CalendarGrid, DateInput, PickerShell, localeWeekStart, sameDay, startOfDay, toInputValue, validDate, useCalendarFocus } from './date-range-picker/calendar'
import { formatDate } from './utils'
import { useFormEdit } from './field'
import { useControlled } from './internal/use-controlled'
import { useExplicitLocale, useLabels, useLocale } from './labels'

export interface DatePickerLabels {
  placeholder: string
  previousMonth: string
  nextMonth: string
  clear: string
  /** Accessible name of the typed date field. */
  date: string
}

export interface DatePickerProps {
  /** Selected day at local midnight; `null` is "no date" (controlled). */
  value?: Date | null
  defaultValue?: Date | null
  onValueChange?: (value: Date | null) => void
  /** Month shown first when there is no value. Defaults to the current month. */
  defaultMonth?: Date
  /** BCP 47 tag for month, weekday and date labels. Defaults to the LabelsProvider locale, then `en-US`. */
  locale?: string
  /** Form field name (or the surrounding Field's); the value is submitted as `YYYY-MM-DD`. */
  name?: string
  /** First day of the week, 0 (Sunday) to 6. Defaults to the first weekday of an explicit locale (prop or LabelsProvider), else Monday. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  /** Earliest selectable day. */
  min?: Date
  /** Latest selectable day. */
  max?: Date
  disabled?: boolean
  /** Marks the trigger `aria-invalid` with the danger border (also set by a Field `error`). */
  invalid?: boolean
  /** Names the trigger; the selected date is appended. Optional inside a Field (the Field label names it). */
  'aria-label'?: string
  labels?: Partial<DatePickerLabels>
  className?: string
}

/**
 * Single date picker: a trigger opening a calendar (in a Popover) plus a typed date field. Values are local
 * calendar dates at midnight. Inside a Field the trigger takes the field look and the Field wiring.
 */
export function DatePicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  defaultMonth,
  locale: localeProp,
  name,
  weekStartsOn,
  min: minProp,
  max: maxProp,
  disabled,
  invalid,
  'aria-label': ariaLabel,
  labels: labelsProp,
  className,
}: DatePickerProps) {
  const labels = useLabels('datePicker', labelsProp)
  const ctxLocale = useLocale()
  const locale = canonicalLocale(localeProp) ?? ctxLocale
  const ctxExplicit = useExplicitLocale()
  const explicitLocale = canonicalLocale(localeProp) ?? ctxExplicit
  const [rawValue, set] = useControlled<Date | null>(valueProp, defaultValue, useFormEdit(name, onValueChange))
  const value = validDate(rawValue) ?? null
  const [open, setOpen] = useState(false)
  const min = minProp && startOfDay(minProp)
  const max = maxProp && startOfDay(maxProp)
  const [focus, setFocus] = useCalendarFocus(startOfDay(value ?? validDate(defaultMonth) ?? new Date()), min, max)
  const gridRef = useRef<HTMLTableElement>(null)

  return (
    <PickerShell
      minChars={14}
      open={open}
      onOpenChange={(next) => {
        if (next && value) setFocus(startOfDay(value))
        setOpen(next)
      }}
      text={value ? formatDate(value, { locale: explicitLocale }) || labels.placeholder : labels.placeholder}
      hasValue={!!value}
      disabled={disabled}
      invalid={invalid}
      aria-label={ariaLabel}
      name={name}
      formValue={toInputValue(value)}
      className={className}
      initialFocus={() => gridRef.current?.querySelector<HTMLElement>('[tabindex="0"]') ?? true}
    >
      <div className="mb-3 flex">
        <DateInput
          label={labels.date}
          value={value}
          min={min}
          max={max}
          onValueChange={(date) => {
            setFocus(date)
            set(date)
          }}
          onClear={() => set(null)}
        />
      </div>
      <CalendarGrid
        focus={focus}
        setFocus={setFocus}
        min={min}
        max={max}
        locale={locale}
        weekStartsOn={weekStartsOn ?? localeWeekStart(explicitLocale)}
        labels={labels}
        gridRef={gridRef}
        onPick={(date) => {
          setFocus(date)
          set(date)
          setOpen(false)
        }}
        dayState={(date) => {
          const on = sameDay(date, value)
          return { edge: on, inRange: false, selected: on }
        }}
      />
      {value && (
        <div className="mt-2 flex justify-end">
          <Button variant="ghost" size="sm" onClick={() => {
            set(null)
            // This button goes away with the value.
            gridRef.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus()
          }}>
            {labels.clear}
          </Button>
        </div>
      )}
    </PickerShell>
  )
}
