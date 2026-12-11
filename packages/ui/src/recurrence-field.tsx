'use client'

import { Input } from './input'
import { Select } from './select'
import { ToggleChip } from './toggle-chip'
import { cn } from './utils'
import { useLabels } from './labels'

export type RecurrenceFreq = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly'

/** Parsed form of an RRULE. Unknown RRULE parts are dropped. */
export interface Recurrence {
  freq: RecurrenceFreq
  interval: number
  /** Two-letter RFC 5545 weekdays (MO..SU), weekly only. */
  byDay: string[]
  /** Day of month, monthly only. */
  monthDay: number
  /** Number of occurrences; takes precedence over `until`. */
  count?: number
  /** Local end date as YYYYMMDD. */
  until?: string
}

const days = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU']
const freqs: Record<string, RecurrenceFreq> = { DAILY: 'daily', WEEKLY: 'weekly', MONTHLY: 'monthly', YEARLY: 'yearly' }
const units = { daily: 'day', weekly: 'week', monthly: 'month', yearly: 'year' } as const
const none: Recurrence = { freq: 'none', interval: 1, byDay: [], monthDay: 1 }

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
  const until = parts.UNTIL?.match(/^\d{8}/)?.[0]
  return {
    freq,
    interval: int(parts.INTERVAL) ?? 1,
    byDay: freq === 'weekly' ? (parts.BYDAY ?? '').split(',').filter((d) => days.includes(d)) : [],
    monthDay: int(parts.BYMONTHDAY) ?? 1,
    count: int(parts.COUNT),
    until: int(parts.COUNT) ? undefined : until,
  }
}

/** Builds the RRULE string, or `null` for "does not repeat". Weekdays are written in Monday-first order. */
export function formatRRule(r: Recurrence): string | null {
  if (r.freq === 'none') return null
  const out = [`FREQ=${r.freq.toUpperCase()}`, `INTERVAL=${Math.max(1, r.interval)}`]
  if (r.freq === 'weekly' && r.byDay.length) out.push(`BYDAY=${days.filter((d) => r.byDay.includes(d)).join(',')}`)
  if (r.freq === 'monthly') out.push(`BYMONTHDAY=${r.monthDay}`)
  if (r.count) out.push(`COUNT=${r.count}`)
  else if (r.until) out.push(`UNTIL=${r.until}`)
  return out.join(';')
}

const weekdayName = (day: string, locale?: string) =>
  // 2024-01-01 is a Monday.
  new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(2024, 0, 1 + days.indexOf(day)))

/** English summary such as "Every 2 weeks on Mon, Wed, 5 times". Weekday names follow `locale`. */
export function summarizeRRule(rule: string | null | undefined, locale?: string): string {
  const r = parseRRule(rule)
  if (r.freq === 'none') return 'Does not repeat'
  const unit = units[r.freq]
  let text = r.interval === 1 ? `Every ${unit}` : `Every ${r.interval} ${unit}s`
  if (r.byDay.length) text += ` on ${days.filter((d) => r.byDay.includes(d)).map((d) => weekdayName(d, locale)).join(', ')}`
  if (r.freq === 'monthly') text += ` on day ${r.monthDay}`
  if (r.count) text += `, ${r.count} ${r.count === 1 ? 'time' : 'times'}`
  else if (r.until) text += `, until ${r.until.slice(0, 4)}-${r.until.slice(4, 6)}-${r.until.slice(6, 8)}`
  return text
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
  ends: string
  never: string
  after: string
  onDate: string
  occurrences: string
  endDate: string
}


export interface RecurrenceFieldProps {
  /** RFC 5545 RRULE (e.g. `FREQ=WEEKLY;INTERVAL=1;BYDAY=MO,WE`) or `null` for "does not repeat". */
  value: string | null
  onChange: (value: string | null) => void
  /** Weekday names and the summary follow this BCP 47 tag. */
  locale?: string
  labels?: Partial<RecurrenceFieldLabels>
  className?: string
}

/** Builds a recurrence rule. The value is an RRULE string; a summary line below shows it in words. */
export function RecurrenceField({ value, onChange, locale, labels: labelsProp, className }: RecurrenceFieldProps) {
  const labels = useLabels('recurrenceField', labelsProp)
  const r = parseRRule(value)
  const set = (patch: Partial<Recurrence>) => onChange(formatRRule({ ...r, ...patch }))
  const end = r.count ? 'count' : r.until ? 'until' : 'never'
  const untilInput = r.until ? `${r.until.slice(0, 4)}-${r.until.slice(4, 6)}-${r.until.slice(6, 8)}` : ''
  const number = (v: string) => Math.max(1, Math.floor(Number(v)) || 1)

  return (
    <div role="group" aria-label={labels.frequency} className={cn('flex flex-col gap-3', className)}>
      <Select
        aria-label={labels.frequency}
        value={r.freq}
        onChange={(e) => set({ freq: e.target.value as RecurrenceFreq })}
        options={(['none', 'daily', 'weekly', 'monthly', 'yearly'] as const).map((f) => ({ value: f, label: labels[f] }))}
      />
      {r.freq !== 'none' && (
        <>
          <div className="flex items-center gap-2 text-sm text-fg-muted">
            {labels.every}
            <Input
              type="number"
              min={1}
              aria-label={labels.every}
              className="w-20"
              value={r.interval}
              onChange={(e) => set({ interval: number(e.target.value) })}
            />
            {units[r.freq]}(s)
          </div>
          {r.freq === 'weekly' && (
            <div className="flex flex-wrap gap-2">
              {days.map((d) => (
                <ToggleChip
                  key={d}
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
              {labels.onDay}
              <Input
                type="number"
                min={1}
                max={31}
                aria-label={labels.onDay}
                className="w-20"
                value={r.monthDay}
                onChange={(e) => set({ monthDay: Math.min(31, number(e.target.value)) })}
              />
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2 text-sm text-fg-muted">
            <Select
              aria-label={labels.ends}
              className="w-40"
              value={end}
              onChange={(e) => {
                const v = e.target.value
                set({ count: v === 'count' ? 5 : undefined, until: v === 'until' ? untilDefault() : undefined })
              }}
              options={[
                { value: 'never', label: `${labels.ends}: ${labels.never}` },
                { value: 'count', label: `${labels.ends}: ${labels.after}` },
                { value: 'until', label: `${labels.ends}: ${labels.onDate}` },
              ]}
            />
            {end === 'count' && (
              <Input type="number" min={1} aria-label={labels.occurrences} className="w-20" value={r.count} onChange={(e) => set({ count: number(e.target.value) })} />
            )}
            {end === 'until' && (
              <Input
                type="date"
                aria-label={labels.endDate}
                className="w-44"
                value={untilInput}
                onChange={(e) => e.target.value && set({ until: e.target.value.replaceAll('-', ''), count: undefined })}
              />
            )}
          </div>
        </>
      )}
      <p aria-live="polite" className="text-sm text-fg-muted">
        {summarizeRRule(value, locale)}
      </p>
    </div>
  )
}

/** Today as YYYYMMDD in local time. */
function untilDefault() {
  const d = new Date()
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
}
