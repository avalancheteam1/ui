'use client'

import { canonicalLocale } from '../internal/locale'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from 'react'
import { Button } from '../button'
import { controlClasses, triggerSurface, useFieldGroupProps, useNameCheck } from '../field'
import { HiddenInput } from '../internal/hidden-input'
import { IconButton } from '../icon-button'
import { useLocale } from '../labels'
import { Popover, PopoverContent, PopoverTrigger } from '../popover'
import { cn, isRtl } from '../utils'

export const addDays = (date: Date, n: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n)
export const sameDay = (a?: Date | null, b?: Date | null) => !!a && !!b && a.getTime() === b.getTime()
export const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
/** The date itself, or undefined for an invalid `Date` (an invalid one must act as no value, never reach `Intl`). */
export const validDate = (date?: Date | null) => (date && !Number.isNaN(date.getTime()) ? date : undefined)
export const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())

/** Same day-of-month `n` months away, clamped to the target month's length. */
export function addMonths(date: Date, n: number) {
  const first = new Date(date.getFullYear(), date.getMonth() + n, 1)
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  return new Date(first.getFullYear(), first.getMonth(), Math.min(date.getDate(), last))
}

/** `YYYY-MM-DD` from the local calendar fields (never `toISOString()`, which shifts the day). */
export const toInputValue = (date?: Date | null) =>
  date && !Number.isNaN(date.getTime()) ? `${String(date.getFullYear()).padStart(4, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}` : ''

/** Local-midnight date from `YYYY-MM-DD`, or undefined when empty, not a real date, or a year below 1000 (one still being typed: `0002`). */
export function fromInputValue(text: string): Date | undefined {
  const m = /^([1-9]\d{3,})-(\d{2})-(\d{2})$/.exec(text)
  if (!m) return undefined
  const date = new Date(+m[1]!, +m[2]! - 1, +m[3]!)
  return date.getMonth() === +m[2]! - 1 && date.getDate() === +m[3]! ? date : undefined
}

/**
 * Weeks (7 days each) covering `month` (1-12), starting on `weekStartsOn` (0 = Sunday, default Monday).
 * Outside days pad the first and last week.
 */
export function monthGrid(year: number, month: number, weekStartsOn = 1): Date[][] {
  const first = new Date(year, month - 1, 1)
  const offset = (first.getDay() - weekStartsOn + 7) % 7
  const days = new Date(year, month, 0).getDate()
  const weeks = Math.ceil((offset + days) / 7)
  return Array.from({ length: weeks }, (_, w) => Array.from({ length: 7 }, (_, i) => new Date(year, month - 1, 1 - offset + w * 7 + i)))
}

/** First weekday of an explicit locale (0 = Sunday), from `Intl.Locale` week info; Monday without a locale or where unsupported. */
export function localeWeekStart(locale?: string): number {
  if (!locale) return 1
  try {
    const l = new Intl.Locale(locale) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number }
      weekInfo?: { firstDay: number }
    }
    const info = l.getWeekInfo?.() ?? l.weekInfo
    if (info) return info.firstDay % 7
  } catch {
    // fall through to the Monday default
  }
  return 1
}

/** Focused day with min/max clamping; the day that holds the roving tabindex. */
export function useCalendarFocus(initial: Date, min?: Date, max?: Date) {
  const clamp = (date: Date) => (min && date < min ? min : max && date > max ? max : date)
  const [focus, setRaw] = useState(() => clamp(initial))
  return [focus, (date: Date) => setRaw(clamp(date))] as const
}

export interface DayState {
  /** Painted as a chosen day (start, end or single date). */
  edge: boolean
  /** Painted as part of a range between the edges. */
  inRange: boolean
  /** `aria-selected`. */
  selected: boolean
}

interface CalendarGridProps {
  focus: Date
  setFocus: (date: Date) => void
  min?: Date
  max?: Date
  locale?: string
  weekStartsOn: number
  labels: { previousMonth: string; nextMonth: string }
  onPick: (date: Date) => void
  dayState: (date: Date) => DayState
  onHover?: (date?: Date) => void
  gridRef: RefObject<HTMLTableElement | null>
}

/** Month navigation and the keyboard-driven day grid shared by DatePicker and DateRangePicker. */
export function CalendarGrid({ focus, setFocus, min, max, locale: localeProp, weekStartsOn: ws, labels, onPick, dayState, onHover, gridRef }: CalendarGridProps) {
  const ctxLocale = useLocale()
  const locale = canonicalLocale(localeProp) ?? ctxLocale
  const moveFocus = useRef(false)
  const fmt = useMemo(
    () => ({
      full: new Intl.DateTimeFormat(locale, { dateStyle: 'full' }),
      month: new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }),
      weekday: new Intl.DateTimeFormat(locale, { weekday: 'short' }),
      day: new Intl.DateTimeFormat(locale, { day: 'numeric' }),
    }),
    [locale],
  )
  // After a key move, move DOM focus to the new day once it has rendered.
  useEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    gridRef.current?.querySelector<HTMLElement>(`[data-day="${dayKey(focus)}"]`)?.focus()
  }, [focus, gridRef])

  const weekStart = (d: Date) => addDays(d, -((d.getDay() - ws + 7) % 7))
  const moves: Record<string, (d: Date) => Date> = {
    ArrowLeft: (d) => addDays(d, -1),
    ArrowRight: (d) => addDays(d, 1),
    ArrowUp: (d) => addDays(d, -7),
    ArrowDown: (d) => addDays(d, 7),
    PageUp: (d) => addMonths(d, -1),
    PageDown: (d) => addMonths(d, 1),
    Home: weekStart,
    End: (d) => addDays(weekStart(d), 6),
  }
  const onKeyDown = (event: KeyboardEvent) => {
    // In RTL the left arrow means the next day.
    const key = isRtl(event.currentTarget as Element) ? ({ ArrowLeft: 'ArrowRight', ArrowRight: 'ArrowLeft' }[event.key] ?? event.key) : event.key
    const move = moves[key]
    if (!move) return
    event.preventDefault()
    moveFocus.current = true
    setFocus(move(focus))
  }

  const today = startOfDay(new Date())
  const grid = monthGrid(focus.getFullYear(), focus.getMonth() + 1, ws)
  // 2024-01-07 is a Sunday.
  const weekdays = Array.from({ length: 7 }, (_, i) => fmt.weekday.format(new Date(2024, 0, 7 + ws + i)))

  return (
    <>
      <div className="mb-2 flex items-center justify-between">
        <IconButton
          variant="ghost"
          size="sm"
          aria-label={labels.previousMonth}
          disabled={!!min && new Date(focus.getFullYear(), focus.getMonth(), 1) <= min}
          onClick={() => setFocus(addMonths(focus, -1))}
        >
          <ChevronLeft aria-hidden="true" className="size-4 rtl:-scale-x-100" />
        </IconButton>
        <div aria-live="polite" className="font-heading text-sm font-medium text-fg-strong">
          {fmt.month.format(focus)}
        </div>
        <IconButton
          variant="ghost"
          size="sm"
          aria-label={labels.nextMonth}
          disabled={!!max && new Date(focus.getFullYear(), focus.getMonth() + 1, 0) >= max}
          onClick={() => setFocus(addMonths(focus, 1))}
        >
          <ChevronRight aria-hidden="true" className="size-4 rtl:-scale-x-100" />
        </IconButton>
      </div>
      <table
        ref={gridRef}
        role="grid"
        aria-label={fmt.month.format(focus)}
        onKeyDown={onKeyDown}
        onMouseLeave={() => onHover?.(undefined)}
        className="border-separate border-spacing-0"
      >
        <thead>
          <tr>
            {weekdays.map((name) => (
              <th key={name} scope="col" className="size-9 text-xs font-medium text-fg-muted">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grid.map((week) => (
            <tr key={dayKey(week[0]!)}>
              {week.map((date) => {
                if (date.getMonth() !== focus.getMonth()) return <td key={dayKey(date)} />
                const { edge, inRange, selected } = dayState(date)
                const isToday = sameDay(date, today)
                return (
                  <td
                    key={dayKey(date)}
                    role="gridcell"
                    aria-selected={selected}
                    className={cn('p-0', inRange && 'bg-accent/25 forced-colors:border-y forced-colors:border-[Highlight] forced-colors:bg-transparent')}
                  >
                    <button
                      type="button"
                      data-day={dayKey(date)}
                      tabIndex={sameDay(date, focus) ? 0 : -1}
                      aria-label={fmt.full.format(date)}
                      aria-current={isToday ? 'date' : undefined}
                      disabled={(!!min && date < min) || (!!max && date > max)}
                      onClick={() => onPick(date)}
                      onMouseEnter={() => onHover?.(date)}
                      onFocus={() => onHover?.(date)}
                      className={cn(
                        'size-9 cursor-pointer rounded-control text-sm tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:text-fg-muted disabled:line-through disabled:hover:bg-transparent',
                        edge
                          ? 'bg-accent text-accent-fg hover:bg-accent-hover forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]'
                          : 'text-fg hover:bg-surface-hover',
                        // Not colour-only: today is underlined and bold.
                        isToday && 'font-semibold underline underline-offset-4',
                        inRange && 'rounded-none',
                      )}
                    >
                      {fmt.day.format(date)}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

/** Native `<input type="date">` bound to a local-midnight `Date`. Invalid or incomplete text is ignored unless `onClear` is given. */
export function DateInput({
  value,
  onValueChange,
  onClear,
  min,
  max,
  label,
}: {
  value?: Date | null
  onValueChange: (date: Date) => void
  onClear?: () => void
  min?: Date
  max?: Date
  label: string
}) {
  // Text that is not a selectable date yet. Without it React would write the old value back into the field while the user types.
  const [draft, setDraft] = useState<string | null>(null)
  return (
    <input
      type="date"
      aria-label={label}
      value={draft ?? toInputValue(value)}
      min={toInputValue(min) || undefined}
      max={toInputValue(max) || undefined}
      onChange={(e) => {
        const date = fromInputValue(e.target.value)
        if (date && !(min && date < min) && !(max && date > max)) {
          setDraft(null)
          return onValueChange(date)
        }
        setDraft(e.target.value)
        if (e.target.value === '') onClear?.()
      }}
      onBlur={() => setDraft(null)}
      className={cn(controlClasses, 'h-control-sm min-w-0 flex-1 px-2 text-sm')}
    />
  )
}

/** The danger border, plus a dashed one in forced colors where the colour is dropped. */
const invalidClasses = 'aria-invalid:border-tone-danger forced-colors:aria-invalid:border-dashed'

type GroupOwn = {
  id?: string
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean
  disabled?: boolean
  name?: string
}

interface PickerShellProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Text on the trigger: the value or the placeholder. */
  text: string
  /** Replaces `text` for assistive technology when the visible text is shorter (a preset label without its dates). */
  spokenText?: string
  hasValue: boolean
  disabled?: boolean
  invalid?: boolean
  'aria-label'?: string
  /** Form field name; falls back to the surrounding Field's. */
  name?: string
  /** Local `YYYY-MM-DD` value(s) submitted under `name`. */
  formValue: string | readonly string[]
  className?: string
  /** Width of the longest usual text in `ch`, so the trigger does not grow or shrink with the chosen date ("1 Mar" vs "28 Mar"). */
  minChars?: number
  initialFocus: () => HTMLElement | boolean
  children: ReactNode
}

/**
 * Trigger plus popover of DatePicker and DateRangePicker. Standalone the trigger is a secondary Button; inside a
 * Field it takes the field look, the Field id and describedby/invalid wiring, and is named by label plus its text.
 */
export function PickerShell({ open, onOpenChange, text, spokenText, hasValue, disabled, invalid, 'aria-label': ariaLabel, name, formValue, className, minChars, initialFocus, children }: PickerShellProps) {
  // Room for the text plus padding, gap and the calendar icon, but never wider than the space the trigger is given.
  const style = minChars ? { minWidth: `min(100%, calc(${minChars}ch + 4.5rem))` } : undefined
  const [wired, inField] = useFieldGroupProps<GroupOwn>({ 'aria-label': ariaLabel, 'aria-invalid': invalid || undefined, disabled, name })
  useNameCheck('DatePicker', !!ariaLabel)
  return (
    <>
    <HiddenInput name={wired.name} value={formValue} disabled={wired.disabled} />
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger
        id={wired.id}
        disabled={wired.disabled}
        aria-describedby={wired['aria-describedby']}
        aria-invalid={wired['aria-invalid']}
        aria-labelledby={inField && wired.id ? `${wired['aria-labelledby']} ${wired.id}` : undefined}
        aria-label={!inField && ariaLabel ? `${ariaLabel}: ${spokenText ?? text}` : undefined}
        render={
          inField ? (
            <button
              type="button"
              style={style}
              className={cn(controlClasses, 'flex h-control-md cursor-pointer items-center justify-between gap-2 px-3 text-start text-sm', invalidClasses, !hasValue && 'text-fg-muted', className)}
            />
          ) : (
            <Button variant="secondary" style={style} className={cn('justify-start font-normal', triggerSurface, invalidClasses, !hasValue && 'text-fg-muted', className)} />
          )
        }
      >
        <span key={text} className="truncate" aria-hidden={spokenText ? true : undefined}>
          {text}
        </span>
        {spokenText && (
          <span key={spokenText} className="sr-only">
            {spokenText}
          </span>
        )}
        {inField && <CalendarDays aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto" initialFocus={initialFocus}>
        {children}
      </PopoverContent>
    </Popover>
    </>
  )
}
