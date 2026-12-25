'use client'

import { dateFormat } from './internal/intl'
import { useState, type ComponentProps } from 'react'
import { FieldReset, useFieldGroupProps, useFormEdit } from './field'
import { Input } from './input'
import { HiddenInput } from './internal/hidden-input'
import { Select } from './select'
import { ToggleChip } from './toggle-chip'
import { cn } from './utils'
import { defaultLabels, useLabels } from './labels'

export type RecurrenceFreq = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly'

/** Parsed form of an RRULE. Unknown RRULE parts are dropped. */
export interface Recurrence {
  freq: RecurrenceFreq
  interval: number
  /** Two-letter RFC 5545 weekdays (MO..SU), weekly only. */
  byDay: string[]
  /** Day of month, monthly only. Unset: no BYMONTHDAY, so the day comes from the event start (DTSTART). */
  monthDay?: number
  /** Number of occurrences; takes precedence over `until`. */
  count?: number
  /** Local end date as YYYYMMDD. */
  until?: string
}

const days = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU']
const freqs: Record<string, RecurrenceFreq> = { DAILY: 'daily', WEEKLY: 'weekly', MONTHLY: 'monthly', YEARLY: 'yearly' }
const none: Recurrence = { freq: 'none', interval: 1, byDay: [] }

/** Parses e.g. `FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE`. `null`, empty or unsupported rules give "does not repeat". */
export function parseRRule(rule: string | null | undefined): Recurrence {
  const parts = Object.fromEntries(
    (rule ?? '')
      .replace(/^RRULE:/i, '')
      .split(';')
      .map((p) => p.split('=') as [string, string | undefined]),
  )
  const freq = freqs[(parts.FREQ ?? '').toUpperCase()]
  if (!freq) return none
  const int = (v?: string) => (v && /^\d+$/.test(v) && Number(v) > 0 ? Number(v) : undefined)
  const until = untilDate(parts.UNTIL)
  return {
    freq,
    interval: int(parts.INTERVAL) ?? 1,
    byDay: freq === 'weekly' ? (parts.BYDAY ?? '').split(',').filter((d) => days.includes(d)) : [],
    monthDay: int(parts.BYMONTHDAY),
    count: int(parts.COUNT),
    until: int(parts.COUNT) ? undefined : until,
  }
}

/**
 * The local date (YYYYMMDD) of an UNTIL value: a date (`20261231`), or a UTC date-time (`20261231T225959Z`), which is
 * converted to the local day it falls on so the field shows the date the user picked.
 */
function untilDate(value: string | undefined): string | undefined {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/i.exec(value ?? '')
  if (!m) return undefined
  // ponytail: 23:59:59Z is read as that date (what `end-of-day-utc` writes); `utc` only writes it in a UTC time zone, where both readings agree.
  if (!m[7] || `${m[4]}${m[5]}${m[6]}` === '235959') return `${m[1]}${m[2]}${m[3]}`
  const d = new Date(Date.UTC(+m[1]!, +m[2]! - 1, +m[3]!, +m[4]!, +m[5]!, +m[6]!))
  if (Number.isNaN(d.getTime())) return undefined
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
}

/** End of the local day `YYYYMMDD` as an RFC 5545 UTC date-time: `20261231T225959Z`. */
function untilUtc(date: string): string {
  const d = new Date(+date.slice(0, 4), +date.slice(4, 6) - 1, +date.slice(6, 8), 23, 59, 59)
  if (Number.isNaN(d.getTime())) return date
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

export type UntilFormat = 'date' | 'utc' | 'end-of-day-utc'

export interface FormatRRuleOptions {
  /** `date` (default) writes `UNTIL=20261231`; `utc` writes the end of that local day as `UNTIL=20261231T225959Z`, which RFC 5545 requires when the event start has a time; `end-of-day-utc` writes the date at 23:59:59 UTC (`UNTIL=20261231T235959Z`) in every time zone. */
  until?: UntilFormat
}

/** Builds the RRULE string, or `null` for "does not repeat". Weekdays are written in Monday-first order. */
export function formatRRule(r: Recurrence, { until = 'date' }: FormatRRuleOptions = {}): string | null {
  if (r.freq === 'none') return null
  const out = [`FREQ=${r.freq.toUpperCase()}`, `INTERVAL=${Math.max(1, r.interval)}`]
  if (r.freq === 'weekly' && r.byDay.length) out.push(`BYDAY=${days.filter((d) => r.byDay.includes(d)).join(',')}`)
  if (r.freq === 'monthly' && r.monthDay) out.push(`BYMONTHDAY=${r.monthDay}`)
  if (r.count) out.push(`COUNT=${r.count}`)
  else if (r.until) out.push(`UNTIL=${until === 'utc' ? untilUtc(r.until) : until === 'end-of-day-utc' ? `${r.until}T235959Z` : r.until}`)
  return out.join(';')
}

const weekdayName = (day: string, locale?: string) =>
  // 2024-01-01 is a Monday.
  dateFormat(locale, { weekday: 'short' }).format(new Date(2024, 0, 1 + days.indexOf(day)))

/** Summary such as "Every 2 weeks on Mon, Wed, 5 times". Weekday names follow `locale`, the sentence follows `labels` (English by default; usable without React). */
export function summarizeRRule(rule: string | null | undefined, locale?: string, labels: Pick<RecurrenceFieldLabels, 'none' | 'summary'> = defaultLabels.recurrenceField): string {
  const r = parseRRule(rule)
  if (r.freq === 'none') return labels.none
  return labels.summary({
    freq: r.freq,
    interval: r.interval,
    days: days.filter((d) => r.byDay.includes(d)).map((d) => weekdayName(d, locale)),
    monthDay: r.monthDay,
    count: r.count,
    until: r.until && `${r.until.slice(0, 4)}-${r.until.slice(4, 6)}-${r.until.slice(6, 8)}`,
  })
}

export interface RecurrenceFieldLabels {
  frequency: string
  none: string
  daily: string
  weekly: string
  monthly: string
  yearly: string
  every: string
  onDay: string
  /** Placeholder of the empty day-of-month input: the day comes from the event start. */
  startDay: string
  ends: string
  never: string
  after: string
  onDate: string
  occurrences: string
  endDate: string
  /** Unit next to the interval input, e.g. "week(s)". */
  unit: (freq: Exclude<RecurrenceFreq, 'none'>) => string
  /** The summary sentence; `days` are localised weekday names, `until` is `YYYY-MM-DD`. */
  summary: (rule: { freq: Exclude<RecurrenceFreq, 'none'>; interval: number; days: string[]; monthDay?: number; count?: number; until?: string }) => string
}


export interface RecurrenceFieldProps {
  /** How the end date is written: `date` (default, `UNTIL=20261231`), `utc` (`UNTIL=20261231T225959Z`, the end of the local day, what RFC 5545 asks for when the event start has a time) or `end-of-day-utc` (`UNTIL=20261231T235959Z`). All are read back. */
  untilFormat?: UntilFormat
  /** RFC 5545 RRULE (e.g. `FREQ=WEEKLY;INTERVAL=1;BYDAY=MO,WE`) or `null` for "does not repeat". */
  value: string | null
  onValueChange: (value: string | null) => void
  /** Weekday names and the summary follow this BCP 47 tag. */
  locale?: string
  labels?: Partial<RecurrenceFieldLabels>
  className?: string
}

/** Number input that lets the field be empty while typing: commits a valid number at once, restores the committed one on blur. */
function NumberDraft({ value, onCommit, onClear, max, ...props }: { value: number | undefined; onCommit: (n: number) => void; onClear?: () => void; max?: number } & Omit<ComponentProps<typeof Input>, 'value' | 'onChange' | 'type'>) {
  const [draft, setDraft] = useState<string | null>(null)
  return (
    <Input
      {...props}
      type="number"
      min={1}
      max={max}
      value={draft ?? value ?? ''}
      onChange={(e) => {
        setDraft(e.target.value)
        const n = Math.floor(Number(e.target.value))
        if (e.target.value === '') onClear?.()
        else if (n >= 1) onCommit(Math.min(max ?? Infinity, n))
      }}
      onBlur={(e) => {
        setDraft(null)
        props.onBlur?.(e)
      }}
    />
  )
}

/** Builds a recurrence rule. The value is an RRULE string; a summary line below shows it in words. */
export function RecurrenceField({ value, onValueChange: onValueChangeProp, locale, untilFormat = 'date', labels: labelsProp, className }: RecurrenceFieldProps) {
  const labels = useLabels('recurrenceField', labelsProp)
  const [wired] = useFieldGroupProps({ 'aria-label': labels.frequency })
  const onValueChange = useFormEdit(undefined, onValueChangeProp)
  const parts = { disabled: wired.disabled, invalid: !!wired['aria-invalid'] }
  const r = parseRRule(value)
  const set = (patch: Partial<Recurrence>) => onValueChange(formatRRule({ ...r, ...patch }, { until: untilFormat }))
  // An emptied end date cannot be read back from the value, so remember the value it produced: any outside change drops it.
  const [emptiedUntilAt, setEmptiedUntilAt] = useState<string | null>(null)
  const end = r.count ? 'count' : r.until || (emptiedUntilAt !== null && emptiedUntilAt === value) ? 'until' : 'never'
  const untilInput = r.until ? `${r.until.slice(0, 4)}-${r.until.slice(4, 6)}-${r.until.slice(6, 8)}` : ''

  return (
    <div
      role="group"
      id={wired.id}
      aria-label={wired['aria-label']}
      aria-labelledby={wired['aria-labelledby']}
      aria-describedby={wired['aria-describedby']}
      className={cn('flex flex-col gap-3', className)}
    >
      <HiddenInput name={wired.name} value={value} disabled={wired.disabled} />
      <FieldReset>
      <Select
        {...parts}
        aria-label={labels.frequency}
        value={r.freq}
        onChange={(e) => set({ freq: e.target.value as RecurrenceFreq })}
        options={(['none', 'daily', 'weekly', 'monthly', 'yearly'] as const).map((f) => ({ value: f, label: labels[f] }))}
      />
      {r.freq !== 'none' && (
        <>
          <div className="flex items-center gap-2 text-sm text-fg-muted">
            <span>{labels.every}</span>
            <NumberDraft {...parts} aria-label={labels.every} className="w-20" value={r.interval} onCommit={(interval) => set({ interval })} />
            <span>{labels.unit(r.freq, r.interval)}</span>
          </div>
          {r.freq === 'weekly' && (
            <div className="flex flex-wrap gap-2">
              {days.map((d) => (
                <ToggleChip
                  key={d}
                  disabled={parts.disabled}
                  pressed={r.byDay.includes(d)}
                  onPressedChange={(on) => set({ byDay: on ? [...r.byDay, d] : r.byDay.filter((x) => x !== d) })}
                >
                  {weekdayName(d, locale)}
                </ToggleChip>
              ))}
            </div>
          )}
          {r.freq === 'monthly' && (
            <div className="flex items-center gap-2 text-sm text-fg-muted">
              <span>{labels.onDay}</span>
              <NumberDraft
                {...parts}
                aria-label={labels.onDay}
                placeholder={labels.startDay}
                className="w-28"
                max={31}
                value={r.monthDay}
                onCommit={(monthDay) => set({ monthDay })}
                // Cleared: no BYMONTHDAY, the day comes from the event start.
                onClear={() => set({ monthDay: undefined })}
              />
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2 text-sm text-fg-muted">
            <Select
              {...parts}
              aria-label={labels.ends}
              className="w-40"
              value={end}
              onChange={(e) => {
                const v = e.target.value
                setEmptiedUntilAt(null)
                set({ count: v === 'count' ? 5 : undefined, until: v === 'until' ? untilDefault() : undefined })
              }}
              options={[
                { value: 'never', label: labels.endsNever },
                { value: 'count', label: labels.endsAfter },
                { value: 'until', label: labels.endsOnDate },
              ]}
            />
            {end === 'count' && (
              <NumberDraft {...parts} aria-label={labels.occurrences} className="w-20" value={r.count ?? 1} onCommit={(count) => set({ count })} />
            )}
            {end === 'until' && (
              <Input
                {...parts}
                type="date"
                aria-label={labels.endDate}
                className="w-44"
                value={untilInput}
                onChange={(e) => {
                  const until = e.target.value.replaceAll('-', '') || undefined
                  const next = formatRRule({ ...r, until, count: undefined }, { until: untilFormat })
                  setEmptiedUntilAt(until ? null : next)
                  onValueChange(next)
                }}
              />
            )}
          </div>
        </>
      )}
      </FieldReset>
      <p aria-live="polite" className="text-sm text-fg-muted">
        {summarizeRRule(value, locale, labels)}
      </p>
    </div>
  )
}

/** Today as YYYYMMDD in local time. */
function untilDefault() {
  const d = new Date()
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
}
