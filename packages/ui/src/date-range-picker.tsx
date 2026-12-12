'use client'

import { useRef, useState } from 'react'
import { Button } from './button'
import { CalendarGrid, toInputValue, DateInput, PickerShell, localeWeekStart, monthGrid, sameDay, startOfDay, useCalendarFocus, validDate } from './date-range-picker/calendar'
import { formatDate } from './utils'
import { useControlled } from './internal/use-controlled'
import { useExplicitLocale, useLabels, useLocale } from './labels'

export { monthGrid }

/** Calendar dates as local-midnight `Date`s. `to` is unset while the second click is pending. */
export interface DateRange {
  from?: Date
  to?: Date
}

export interface DateRangePreset {
  label: string
  /** A fixed range, or a function evaluated on click (e.g. "Last 7 days"). */
  value: DateRange | (() => DateRange)
}

export interface DateRangePickerLabels {
  placeholder: string
  previousMonth: string
  nextMonth: string
  clear: string
  /** Accessible name of the typed start date field. */
  from: string
  /** Accessible name of the typed end date field. */
  to: string
}

export interface DateRangePickerProps {
  value?: DateRange
  defaultValue?: DateRange
  onValueChange?: (value: DateRange) => void
  presets?: DateRangePreset[]
  /** Month shown first when there is no `from` date. Defaults to the current month. */
  defaultMonth?: Date
  /** BCP 47 tag for month, weekday and date labels. Defaults to the LabelsProvider locale, then `en-US`. */
  locale?: string
  /** Form field name (or the surrounding Field's); submits two `YYYY-MM-DD` entries, from then to, once a range is set. */
  name?: string
  /** First day of the week, 0 (Sunday) to 6. Defaults to the first weekday of an explicit locale (prop or LabelsProvider), else Monday. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  /** Earliest selectable day; earlier days are disabled and keyboard focus stops there. */
  min?: Date
  /** Latest selectable day, e.g. today to block future dates. */
  max?: Date
  disabled?: boolean
  /** Names the trigger; the selected range is appended. Optional inside a Field (the Field label names it). */
  'aria-label'?: string
  labels?: Partial<DateRangePickerLabels>
  className?: string
}

/**
 * Range picker: a trigger opening a calendar (in a Popover) with two typed date fields and optional presets.
 * Inside a Field the trigger takes the field look and the Field wiring.
 */
export function DateRangePicker({
  value: valueProp,
  defaultValue,
  onValueChange,
  presets,
  defaultMonth,
  locale: localeProp,
  name,
  weekStartsOn,
  min: minProp,
  max: maxProp,
  disabled,
  'aria-label': ariaLabel,
  labels: labelsProp,
  className,
}: DateRangePickerProps) {
  const labels = useLabels('dateRangePicker', labelsProp)
  const ctxLocale = useLocale()
  const locale = localeProp ?? ctxLocale
  const ctxExplicit = useExplicitLocale()
  const explicitLocale = localeProp ?? ctxExplicit
  const [rawValue, commit] = useControlled<DateRange>(valueProp, defaultValue ?? {}, (next) => {
    onValueChange?.(next)
  })
  const value: DateRange = { from: validDate(rawValue.from), to: validDate(rawValue.to) }
  const [open, setOpen] = useState(false)
  const min = minProp && startOfDay(minProp)
  const max = maxProp && startOfDay(maxProp)
  const [focus, setFocus] = useCalendarFocus(startOfDay(value.from ?? validDate(defaultMonth) ?? new Date()), min, max)
  // Day under the pointer (or keyboard focus) while picking the second date, to preview the span.
  const [hover, setHover] = useState<Date>()
  const gridRef = useRef<HTMLTableElement>(null)
  const ws = weekStartsOn ?? localeWeekStart(explicitLocale)

  const pick = (date: Date) => {
    setFocus(date)
    if (value.from && !value.to) {
      const [from, to] = date < value.from ? [date, value.from] : [value.from, date]
      commit({ from, to })
      setOpen(false)
    } else commit({ from: date, to: undefined })
  }

  const fmtDate = (d: Date) => formatDate(d, { locale })
  const text = value.from && fmtDate(value.from) ? `${fmtDate(value.from)} – ${value.to ? fmtDate(value.to) || '…' : '…'}` : labels.placeholder
  // Painted range: the committed one, or from → hovered day while `to` is pending.
  const [start, end] =
    value.from && !value.to && hover ? (hover < value.from ? [hover, value.from] : [value.from, hover]) : [value.from, value.to]

  return (
    <PickerShell
      open={open}
      onOpenChange={(next) => {
        if (next && value.from) setFocus(startOfDay(value.from))
        setOpen(next)
      }}
      text={text}
      hasValue={!!value.from}
      disabled={disabled}
      aria-label={ariaLabel}
      name={name}
      formValue={[value.from, value.to].filter(Boolean).map(toInputValue)}
      className={className}
      initialFocus={() => gridRef.current?.querySelector<HTMLElement>('[tabindex="0"]') ?? true}
    >
      {presets && presets.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {presets.map((preset) => (
            <Button
              key={preset.label}
              variant="outline"
              size="sm"
              onClick={() => {
                const range = typeof preset.value === 'function' ? preset.value() : preset.value
                commit(range)
                if (range.from) setFocus(startOfDay(range.from))
                setOpen(false)
              }}
            >
              {preset.label}
            </Button>
          ))}
        </div>
      )}
      <div className="mb-3 flex gap-2">
        <DateInput
          label={labels.from}
          value={value.from}
          min={min}
          max={max}
          onValueChange={(from) => {
            setFocus(from)
            commit({ from, to: value.to && value.to >= from ? value.to : undefined })
          }}
        />
        <DateInput
          label={labels.to}
          value={value.to}
          min={value.from ?? min}
          max={max}
          onValueChange={(to) => {
            setFocus(to)
            commit({ from: value.from ?? to, to })
          }}
        />
      </div>
      <CalendarGrid
        focus={focus}
        setFocus={setFocus}
        min={min}
        max={max}
        locale={locale}
        weekStartsOn={ws}
        labels={labels}
        onPick={pick}
        onHover={setHover}
        gridRef={gridRef}
        dayState={(date) => ({
          edge: sameDay(date, start) || sameDay(date, end),
          inRange: !!start && !!end && date > start && date < end,
          selected: sameDay(date, value.from) || sameDay(date, value.to) || (!!value.from && !!value.to && date > value.from && date < value.to),
        })}
      />
      {value.from && (
        <div className="mt-2 flex justify-end">
          <Button variant="ghost" size="sm" onClick={() => commit({})}>
            {labels.clear}
          </Button>
        </div>
      )}
    </PickerShell>
  )
}
