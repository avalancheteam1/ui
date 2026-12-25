'use client'

import { canonicalLocale } from './internal/locale'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Check } from 'lucide-react'
import { Button } from './button'
import { CalendarGrid, toInputValue, DateInput, PickerShell, localeWeekStart, monthGrid, sameDay, startOfDay, useCalendarFocus, validDate } from './date-range-picker/calendar'
import { formatDate } from './utils'
import { useFormEdit } from './field'
import { useControlled } from './internal/use-controlled'
import { warnOnce } from './internal/dev'
import { useExplicitLocale, useLabels, useLocale, type LabelsOf } from './labels'

export { monthGrid }

/** Calendar dates as local-midnight `Date`s. A missing end is open (`{ from }` has no end, `{}` is all time). */
export interface DateRange {
  from?: Date
  to?: Date
}

export interface DateRangePreset {
  /** Stable key for `preset` / `onPresetChange`, e.g. `'last_30'` kept in the URL. Without it the preset only sets the range. */
  id?: string
  label: string
  /**
   * A fixed range, or a function (e.g. "Last 7 days") evaluated when chosen and on every render while it is the
   * active preset, on the client only: the server render shows `value`.
   */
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
  /** Spoken trigger text while a preset is active: its label and the formatted dates. */
  preset: (name: string, dates: string) => string
}

export interface DateRangePickerProps {
  value?: DateRange
  defaultValue?: DateRange
  onValueChange?: (value: DateRange) => void
  presets?: DateRangePreset[]
  /**
   * Id of the active preset. While it matches a preset, the trigger shows that preset's label and the picker uses the
   * preset's evaluated range instead of `value`. `null` or an unknown id means no preset.
   */
  preset?: string | null
  defaultPreset?: string | null
  /** Called with the id when a preset with an id is chosen, and with `null` when a manual change or a preset without id replaces it. */
  onPresetChange?: (id: string | null) => void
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
  /** Called when the popover opens or closes, e.g. to apply the range once the user is done. */
  onOpenChange?: (open: boolean) => void
  /** Names the trigger; the selected range is appended. Optional inside a Field (the Field label names it). */
  'aria-label'?: string
  labels?: LabelsOf<'dateRangePicker'>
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
  preset: presetProp,
  defaultPreset,
  onPresetChange,
  defaultMonth,
  locale: localeProp,
  name,
  weekStartsOn,
  min: minProp,
  max: maxProp,
  disabled,
  onOpenChange,
  'aria-label': ariaLabel,
  labels: labelsProp,
  className,
}: DateRangePickerProps) {
  const labels = useLabels('dateRangePicker', labelsProp)
  const ctxLocale = useLocale()
  const locale = canonicalLocale(localeProp) ?? ctxLocale
  const ctxExplicit = useExplicitLocale()
  const explicitLocale = canonicalLocale(localeProp) ?? ctxExplicit
  const [rawValue, commit] = useControlled<DateRange>(valueProp, defaultValue ?? {}, useFormEdit(name, onValueChange))
  const [presetId, setPresetId] = useControlled<string | null>(presetProp, defaultPreset ?? null, onPresetChange)
  const active = presetId == null ? undefined : presets?.find((p) => p.id === presetId)
  useEffect(() => {
    if (presetId != null && !active) warnOnce(`date-range-picker-preset-${presetId}`, `DateRangePicker: no preset with id "${presetId}"; showing the value instead.`)
  }, [presetId, active])
  // A function preset reads the clock, so it is evaluated only on the client: the server render shows `value`.
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false)
  const shown = active && (hydrated || typeof active.value !== 'function') ? evaluate(active) : rawValue
  const value: DateRange = { from: validDate(shown.from), to: validDate(shown.to) }
  /** A manual change: commits the range and drops the preset. */
  const set = (range: DateRange) => {
    commit(range)
    if (presetId !== null) setPresetId(null)
  }
  const [open, setOpen] = useControlled<boolean>(undefined, false, onOpenChange)
  const min = minProp && startOfDay(minProp)
  const max = maxProp && startOfDay(maxProp)
  const [focus, setFocus] = useCalendarFocus(startOfDay(value.from ?? value.to ?? validDate(defaultMonth) ?? new Date()), min, max)
  // Day under the pointer (or keyboard focus) while picking the second date, to preview the span.
  const [hover, setHover] = useState<Date>()
  // A first day click waits for the second; an open-ended `{ from }` value alone does not.
  const [pending, setPending] = useState(false)
  const gridRef = useRef<HTMLTableElement>(null)
  const ws = weekStartsOn ?? localeWeekStart(explicitLocale)

  const pick = (date: Date) => {
    setFocus(date)
    if (pending && value.from) {
      const [from, to] = date < value.from ? [date, value.from] : [value.from, date]
      set({ from, to })
      setPending(false)
      setOpen(false)
    } else {
      set({ from: date, to: undefined })
      setPending(true)
    }
  }

  const fmtDate = (d: Date) => formatDate(d, { locale: explicitLocale })
  const dates = value.from || value.to ? `${(value.from && fmtDate(value.from)) || '…'} – ${(value.to && fmtDate(value.to)) || '…'}` : ''
  const text = active ? active.label : dates || labels.placeholder
  // Painted range: the committed one, or from → hovered day while `to` is pending.
  const [start, end] =
    pending && value.from && !value.to && hover ? (hover < value.from ? [hover, value.from] : [value.from, hover]) : [value.from, value.to]

  return (
    <PickerShell
      minChars={30}
      open={open}
      onOpenChange={(next) => {
        const anchor = value.from ?? value.to
        if (next && anchor) setFocus(startOfDay(anchor))
        if (!next) setPending(false)
        setOpen(next)
      }}
      text={text}
      spokenText={active && dates ? labels.preset(active.label, dates) : undefined}
      hasValue={!!(active || value.from || value.to)}
      disabled={disabled}
      aria-label={ariaLabel}
      name={name}
      // Positional: an open end submits '' so `to`-only ranges are not read as `from`; nothing while both are empty.
      formValue={value.from || value.to ? [value.from, value.to].map((x) => (x ? toInputValue(x) : '')) : []}
      className={className}
      initialFocus={() => gridRef.current?.querySelector<HTMLElement>('[tabindex="0"]') ?? true}
    >
      {presets && presets.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {presets.map((preset) => (
            <Button
              key={preset.id ?? preset.label}
              variant="secondary"
              size="sm"
              aria-pressed={preset.id === undefined ? undefined : preset === active}
              onClick={() => {
                const range = evaluate(preset)
                commit(range)
                // After onValueChange, so an app that stores the dates there can replace them with the id here.
                if (preset.id !== undefined || presetId !== null) setPresetId(preset.id ?? null)
                const anchor = validDate(range.from) ?? validDate(range.to)
                if (anchor) setFocus(startOfDay(anchor))
                setPending(false)
                setOpen(false)
              }}
            >
              {preset === active && <Check aria-hidden="true" />}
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
            const to = value.to && value.to >= from ? value.to : undefined
            set({ from, to })
            setPending(!to)
          }}
        />
        <DateInput
          label={labels.to}
          value={value.to}
          min={value.from ?? min}
          max={max}
          onValueChange={(to) => {
            setFocus(to)
            set({ from: value.from ?? to, to })
            setPending(false)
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
      {(active || value.from || value.to) && (
        <div className="mt-2 flex justify-end">
          <Button variant="ghost" size="sm" onClick={() => {
              set({})
              setPending(false)
            }}>
            {labels.clear}
          </Button>
        </div>
      )}
    </PickerShell>
  )
}

const noSubscribe = () => () => {}

function evaluate(preset: DateRangePreset): DateRange {
  return (typeof preset.value === 'function' ? preset.value() : preset.value) ?? {}
}

export type RangePresetKind = 'thisMonth' | 'lastMonth' | 'thisQuarter' | 'lastQuarter' | 'thisYear' | 'lastYear'

const ALL_KINDS: RangePresetKind[] = ['thisMonth', 'lastMonth', 'thisQuarter', 'lastQuarter', 'thisYear', 'lastYear']

/** The first and last day of a calendar month, quarter or year containing `now`, moved by `shift` periods. */
function periodRange(kind: RangePresetKind, now: Date): DateRange {
  const y = now.getFullYear()
  const m = now.getMonth()
  if (kind === 'thisMonth' || kind === 'lastMonth') {
    const k = kind === 'thisMonth' ? 0 : -1
    return { from: new Date(y, m + k, 1), to: new Date(y, m + k + 1, 0) }
  }
  if (kind === 'thisQuarter' || kind === 'lastQuarter') {
    const q = Math.floor(m / 3) * 3 + (kind === 'thisQuarter' ? 0 : -3)
    return { from: new Date(y, q, 1), to: new Date(y, q + 3, 0) }
  }
  const k = kind === 'thisYear' ? 0 : -1
  return { from: new Date(y + k, 0, 1), to: new Date(y + k, 11, 31) }
}

/**
 * Ready-made `presets` for `DateRangePicker`: this and last month, quarter and year, with ids (`thisMonth`, ...) you can
 * keep in the URL. Pass `kinds` to pick some or reorder them. Labels come from the `dateRangePresets` namespace.
 */
export function useRangePresets(kinds: readonly RangePresetKind[] = ALL_KINDS, labels?: LabelsOf<'dateRangePresets'>): DateRangePreset[] {
  const l = useLabels('dateRangePresets', labels)
  return kinds.map((kind) => ({ id: kind, label: l[kind], value: () => periodRange(kind, new Date()) }))
}
