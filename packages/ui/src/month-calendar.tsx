'use client'

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { canonicalLocale } from './internal/locale'
import { localeWeekStart } from './date-range-picker/calendar'
import { useControlled } from './internal/use-controlled'
import { Button } from './button'
import { cn, isRtl } from './utils'
import { useExplicitLocale, useLabels, useLocale } from './labels'

export type MonthCalendarTone = 'neutral' | 'accent' | 'info' | 'success' | 'warning' | 'danger' | `cat-${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8}`

export interface MonthCalendarEvent {
  id: string
  /**
   * Start, in local time. All-day events: pass local midnight of the day (an all-day date stored
   * as UTC midnight becomes `new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())`, or it
   * shifts a day for viewers west of UTC). Recurring events: pass one entry per occurrence.
   */
  date: Date
  /** Default `true`. Timed events (`false`) show their start time and sort after all-day ones by time. */
  allDay?: boolean
  label: string
  tone?: MonthCalendarTone
  /** Longer text for the browser tooltip (place, time, owner). Defaults to `label`. */
  tooltip?: string
}

export interface MonthCalendarLabels {
  previousMonth: string
  nextMonth: string
  today: string
  /** Shown as "+k more" on a crowded day; expands the day. */
  more: (count: number) => string
  /** Collapses an expanded day again. */
  less: string
  /** Accessible name of a day button that has events: the full date and the number of events. */
  dayWithEvents: (date: string, count: number) => string
}

export interface MonthCalendarProps {
  /** Any date in the shown month (controlled). */
  month?: Date
  defaultMonth?: Date
  onMonthChange?: (month: Date) => void
  events: readonly MonthCalendarEvent[]
  onSelectDate?: (date: Date) => void
  onSelectEvent?: (event: MonthCalendarEvent) => void
  selectedDate?: Date
  /** 0 = Sunday ... 6 = Saturday. Defaults to the first weekday of an explicit locale (prop or LabelsProvider), else Monday. */
  weekStartsOn?: number
  /** BCP 47 tag for month and weekday names. Defaults to the LabelsProvider locale, then `en-US`. */
  locale?: string
  labels?: Partial<MonthCalendarLabels>
  /** Events shown per day before "+k more". Default 3. */
  maxEvents?: number
  className?: string
}


const chipTone: Record<MonthCalendarTone, string> = {
  neutral: 'bg-tone-neutral-soft text-tone-neutral',
  accent: 'bg-accent-soft text-fg-accent',
  info: 'bg-tone-info-soft text-tone-info',
  success: 'bg-tone-success-soft text-tone-success',
  warning: 'bg-tone-warning-soft text-tone-warning',
  danger: 'bg-tone-danger-soft text-tone-danger',
  'cat-1': 'bg-tone-cat-1-soft text-tone-cat-1',
  'cat-2': 'bg-tone-cat-2-soft text-tone-cat-2',
  'cat-3': 'bg-tone-cat-3-soft text-tone-cat-3',
  'cat-4': 'bg-tone-cat-4-soft text-tone-cat-4',
  'cat-5': 'bg-tone-cat-5-soft text-tone-cat-5',
  'cat-6': 'bg-tone-cat-6-soft text-tone-cat-6',
  'cat-7': 'bg-tone-cat-7-soft text-tone-cat-7',
  'cat-8': 'bg-tone-cat-8-soft text-tone-cat-8',
}
const dotTone: Record<MonthCalendarTone, string> = {
  neutral: 'bg-tone-neutral',
  accent: 'bg-accent',
  info: 'bg-tone-info',
  success: 'bg-tone-success',
  warning: 'bg-tone-warning',
  danger: 'bg-tone-danger',
  'cat-1': 'bg-tone-cat-1',
  'cat-2': 'bg-tone-cat-2',
  'cat-3': 'bg-tone-cat-3',
  'cat-4': 'bg-tone-cat-4',
  'cat-5': 'bg-tone-cat-5',
  'cat-6': 'bg-tone-cat-6',
  'cat-7': 'bg-tone-cat-7',
  'cat-8': 'bg-tone-cat-8',
}

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1)
const key = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
const sameDay = (a?: Date, b?: Date) => !!a && !!b && key(a) === key(b)

/** Same day-of-month `n` months away, clamped to the target month's length. */
function addMonths(d: Date, n: number) {
  const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate()
  return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last))
}

const moves: Record<string, (d: Date) => Date> = {
  ArrowLeft: (d) => addDays(d, -1),
  ArrowRight: (d) => addDays(d, 1),
  ArrowUp: (d) => addDays(d, -7),
  ArrowDown: (d) => addDays(d, 7),
  PageUp: (d) => addMonths(d, -1),
  PageDown: (d) => addMonths(d, 1),
}

/** Month grid with event chips (dots on mobile). Arrow keys move between days, Enter selects; dates are local calendar dates. */
export function MonthCalendar({
  month: monthProp,
  defaultMonth,
  onMonthChange,
  events,
  onSelectDate,
  onSelectEvent,
  selectedDate,
  weekStartsOn: weekStartsOnProp,
  locale: localeProp,
  labels: labelsProp,
  maxEvents = 3,
  className,
}: MonthCalendarProps) {
  const labels = useLabels('monthCalendar', labelsProp)
  const ctxLocale = useLocale()
  const ctxExplicit = useExplicitLocale()
  const explicitLocale = canonicalLocale(localeProp) ?? ctxExplicit
  const locale = explicitLocale ?? ctxLocale
  const weekStartsOn = weekStartsOnProp ?? localeWeekStart(explicitLocale)
  const okDate = (d?: Date) => (d && !Number.isNaN(d.getTime()) ? d : undefined)
  const [monthValue, setMonth] = useControlled(monthProp, startOfMonth(okDate(defaultMonth) ?? new Date()), onMonthChange)
  const month = startOfMonth(okDate(monthValue) ?? new Date())
  const [focus, setFocus] = useState(() => okDate(selectedDate) ?? month)
  const moved = useRef(false)
  const [expandedDays, setExpandedDays] = useState<ReadonlySet<string>>(new Set())
  const toggleDay = (day: string) =>
    setExpandedDays((prev) => {
      const next = new Set(prev)
      if (!next.delete(day)) next.add(day)
      return next
    })
  const root = useRef<HTMLDivElement>(null)
  const uid = useId()

  const fmt = useMemo(
    () => ({
      month: new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }),
      weekday: new Intl.DateTimeFormat(locale, { weekday: 'short' }),
      full: new Intl.DateTimeFormat(locale, { dateStyle: 'full' }),
      time: new Intl.DateTimeFormat(explicitLocale, { timeStyle: 'short' }),
    }),
    [locale, explicitLocale],
  )

  const weeks = useMemo(() => {
    const offset = (month.getDay() - weekStartsOn + 7) % 7
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    return Array.from({ length: Math.ceil((offset + days) / 7) }, (_, w) =>
      Array.from({ length: 7 }, (_, i) => addDays(month, w * 7 + i - offset)),
    )
  }, [month, weekStartsOn])

  const byDay = useMemo(() => {
    const map = new Map<string, MonthCalendarEvent[]>()
    for (const e of events) if (!Number.isNaN(e.date.getTime())) map.set(key(e.date), [...(map.get(key(e.date)) ?? []), e])
    // All-day first, then by start time.
    const at = (e: MonthCalendarEvent) => (e.allDay === false ? e.date.getTime() : -Infinity)
    for (const list of map.values()) list.sort((a, b) => at(a) - at(b))
    return map
  }, [events])

  const [openedDay, setOpenedDay] = useState<{ date: Date; month: string } | null>(null)
  const mobileEvents = openedDay?.month === key(month) ? byDay.get(key(openedDay.date)) : undefined
  const today = new Date()
  const tabKey = weeks.flat().some((d) => sameDay(d, focus)) ? key(focus) : key(month)

  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    root.current?.querySelector<HTMLElement>(`[data-day="${key(focus)}"]`)?.focus()
  }, [focus, month])

  function goTo(next: Date) {
    setMonth(startOfMonth(next))
  }

  function onDayKeyDown(e: KeyboardEvent, date: Date) {
    // In RTL the left arrow means the next day.
    const key = isRtl(e.currentTarget as Element) ? ({ ArrowLeft: 'ArrowRight', ArrowRight: 'ArrowLeft' }[e.key] ?? e.key) : e.key
    const move = moves[key]
    if (!move) return
    e.preventDefault()
    const next = move(date)
    moved.current = true
    setFocus(next)
    if (next.getMonth() !== month.getMonth() || next.getFullYear() !== month.getFullYear()) goTo(next)
  }

  const nav = (n: number) => goTo(addMonths(month, n))

  return (
    <div ref={root} className={cn('flex flex-col gap-3', className)}>
      <div className="flex items-center justify-between gap-2">
        <div aria-live="polite" className="font-heading text-lg font-medium text-fg-strong">
          {fmt.month.format(month)}
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" aria-label={labels.previousMonth} onClick={() => nav(-1)}>
            <span aria-hidden="true">‹</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={() => goTo(new Date())}>
            {labels.today}
          </Button>
          <Button variant="ghost" size="sm" aria-label={labels.nextMonth} onClick={() => nav(1)}>
            <span aria-hidden="true">›</span>
          </Button>
        </div>
      </div>
      <table role="grid" aria-label={fmt.month.format(month)} className="w-full table-fixed border-collapse">
        <thead>
          <tr>
            {weeks[0]!.map((d) => (
              <th key={d.getDay()} scope="col" className="pb-2 text-xs font-medium text-fg-muted">
                {fmt.weekday.format(d)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={key(week[0]!)}>
              {week.map((date) => {
                const dayEvents = byDay.get(key(date)) ?? []
                const inMonth = date.getMonth() === month.getMonth()
                const selected = sameDay(date, selectedDate)
                const expanded = expandedDays.has(key(date))
                const shown = expanded ? dayEvents : dayEvents.slice(0, maxEvents)
                const extra = dayEvents.length - maxEvents
                return (
                  <td key={key(date)} role="gridcell" aria-selected={selected} className="h-14 border border-border p-0 align-top sm:h-28">
                    <div className="flex h-full flex-col gap-1 p-1">
                      <button
                        type="button"
                        data-day={key(date)}
                        tabIndex={key(date) === tabKey ? 0 : -1}
                        aria-label={dayEvents.length ? labels.dayWithEvents(fmt.full.format(date), dayEvents.length) : fmt.full.format(date)}
                        aria-describedby={dayEvents.length ? `${uid}-${key(date)}` : undefined}
                        aria-current={sameDay(date, today) ? 'date' : undefined}
                        onFocus={() => setFocus(date)}
                        onKeyDown={(e) => onDayKeyDown(e, date)}
                        onClick={() => {
                          setFocus(date)
                          if (onSelectEvent) setOpenedDay({ date, month: key(month) })
                          onSelectDate?.(date)
                        }}
                        className={cn(
                          'inline-flex size-7 cursor-pointer items-center justify-center self-start rounded-pill text-sm transition-colors duration-(--t1-duration) ease-t1 hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                          inMonth ? 'text-fg' : 'text-fg-muted',
                          sameDay(date, today) && 'font-semibold text-fg-accent',
                          selected && 'bg-accent text-accent-fg hover:bg-accent-hover',
                        )}
                      >
                        {date.getDate()}
                      </button>
                      {dayEvents.length > 0 && (
                        // Below sm the chips are hidden: the titles stay reachable as the day's description, with no extra focus stop.
                        <span id={`${uid}-${key(date)}`} className="sr-only">
                          {dayEvents.map((e) => e.label).join(', ')}
                        </span>
                      )}
                      <div className="hidden min-w-0 flex-col gap-0.5 sm:flex">
                        {shown.map((e) => (
                          <button
                            key={e.id}
                            type="button"
                            title={e.tooltip ?? e.label}
                            disabled={!onSelectEvent}
                            onClick={() => onSelectEvent?.(e)}
                            className={cn(
                              'cursor-pointer truncate rounded-chip px-1.5 py-0.5 text-start text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-default',
                              chipTone[e.tone ?? 'accent'],
                            )}
                          >
                            {e.allDay === false && <span className="tabular-nums opacity-80">{fmt.time.format(e.date)} </span>}
                            <span>{e.label}</span>
                          </button>
                        ))}
                        {extra > 0 && (
                          <button
                            type="button"
                            aria-expanded={expanded}
                            onClick={() => toggleDay(key(date))}
                            className="cursor-pointer self-start rounded-chip px-1.5 text-xs text-fg-muted hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                          >
                            {expanded ? labels.less : labels.more(extra)}
                          </button>
                        )}
                      </div>
                      {dayEvents.length > 0 && (
                        <div aria-hidden="true" className="flex flex-wrap justify-center gap-0.5 sm:hidden">
                          {dayEvents.slice(0, 3).map((e) => (
                            <span key={e.id} className={cn('size-1.5 rounded-pill', dotTone[e.tone ?? 'accent'])} />
                          ))}
                        </div>
                      )}
                    </div>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {openedDay && mobileEvents?.length && onSelectEvent ? (
        <section aria-label={fmt.full.format(openedDay.date)} className="flex flex-col gap-1 sm:hidden">
          <p key={fmt.full.format(openedDay.date)} className="font-medium">{fmt.full.format(openedDay.date)}</p>
          {mobileEvents.map((event) => (
            <Button key={event.id} variant="secondary" className="min-h-11 h-auto justify-start whitespace-normal text-start" onClick={() => onSelectEvent(event)}>
              {event.allDay === false && <span key={fmt.time.format(event.date)}>{fmt.time.format(event.date)}</span>}
              {event.label}
            </Button>
          ))}
        </section>
      ) : null}
    </div>
  )
}
