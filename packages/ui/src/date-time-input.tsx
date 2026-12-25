'use client'

import { useId, useState, useSyncExternalStore, type ComponentProps } from 'react'
import { DatePicker } from './date-picker'
import { FieldReset, useFieldGroupProps, useNameCheck, useFormEdit } from './field'
import { HiddenInput } from './internal/hidden-input'
import { useControlled } from './internal/use-controlled'
import { warnOnce } from './internal/dev'
import { useLabels, type LabelsOf } from './labels'
import { TimeInput } from './time-input'
import { TimezoneSelect, utcOffset } from './timezone-select'
import { fromWallTime, safeTimeZone, toWallTime, type WallTime } from './date-time-input/zoned'
import { cn, toIso } from './utils'

export interface DateTimeInputProps extends Omit<ComponentProps<'div'>, 'children' | 'defaultValue'> {
  /** The instant (controlled); `null` is "no value". Shown as wall-clock date and time in `timeZone`. */
  value?: Date | null
  defaultValue?: Date | null
  /** Called with the instant once date and time are both set, `null` when either is cleared. */
  onValueChange?: (value: Date | null) => void
  /** IANA zone the date and time are entered in. Default: the viewer's zone (`UTC` during server render). Unknown zones fall back to `UTC`. */
  timeZone?: string
  /** Called when the user picks another zone in the built-in select (`showTimeZone`). Required with a controlled `timeZone`, else the select cannot change it. */
  onTimeZoneChange?: (timeZone: string) => void
  /** Renders a TimezoneSelect next to the inputs. */
  showTimeZone?: boolean
  /** Form field name (or the surrounding Field's); submits the instant as an ISO 8601 UTC string, `''` when empty. */
  name?: string
  /** BCP 47 tag for the date. Defaults to the LabelsProvider locale. */
  locale?: string
  /** Earliest instant. Days before its day in `timeZone` are disabled; on that day the time input gets a native `min`. An earlier value is marked invalid. */
  min?: Date
  /** Latest instant, the same way as `min`. */
  max?: Date
  disabled?: boolean
  /** Makes the time input natively required (also set by a required Field), so an empty input blocks the form and is announced. */
  required?: boolean
  invalid?: boolean
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'dateTimeInput'>
}

const noSubscribe = () => () => {}
const viewerZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone
const serverZone = () => 'UTC'

function localDate({ year, month, day }: WallTime): Date {
  const d = new Date(2000, 0, 1)
  d.setFullYear(year, month - 1, day)
  return d
}

const hhmm = ({ hour, minute }: WallTime) => `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`

function toWall(date: Date | null, time: string): WallTime | null {
  const [hour, minute] = time.split(':').map(Number)
  if (!date || Number.isNaN(date.getTime()) || hour === undefined || minute === undefined) return null
  return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate(), hour, minute }
}

interface Draft {
  date: Date | null
  time: string
}

/** What the user typed, and the value (ms or null) it belongs to: an outside change of `value` drops it. */
interface Stored extends Draft {
  value: number | null
}

// ponytail: rounds past 23:00 to 00:00 of the picked day, not the next day.
/** The current time in `tz`, rounded up to the full hour (11:48 -> 12:00). Called from a handler, never in render. */
function nextFullHour(tz: string): string {
  const now = toWallTime(new Date(), tz)!
  return hhmm({ ...now, hour: (now.hour + (now.minute > 0 ? 1 : 0)) % 24, minute: 0 })
}

const empty = (value: number | null): Stored => ({ date: null, time: '', value })
const sameDay = (w: WallTime | null, d: Date | null) => !!w && !!d && w.year === d.getFullYear() && w.month === d.getMonth() + 1 && w.day === d.getDate()

/**
 * Date plus time entered as wall-clock time in an IANA zone; the value is the UTC instant. The value stays `null`
 * until both date and time are set. Picking another zone in the built-in select keeps the typed date and time,
 * so the instant changes.
 */
export function DateTimeInput({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  timeZone: timeZoneProp,
  onTimeZoneChange,
  showTimeZone = false,
  name,
  locale,
  min,
  max,
  disabled,
  required,
  invalid,
  labels: labelsProp,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  ...rest
}: DateTimeInputProps) {
  const labels = useLabels('dateTimeInput', labelsProp)
  const [wired] = useFieldGroupProps({
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    'aria-invalid': invalid || undefined,
    disabled,
    required,
    name,
  })
  useNameCheck('DateTimeInput', !!ariaLabel || !!ariaLabelledby)
  const offsetId = useId()

  const [rawValue, setValue] = useControlled<Date | null>(valueProp, defaultValue, useFormEdit(name, onValueChange))
  const value = rawValue instanceof Date && !Number.isNaN(rawValue.getTime()) ? rawValue : null
  const [zoneState, setZone] = useControlled<string | undefined>(timeZoneProp, undefined, (z) => z && onTimeZoneChange?.(z))
  const viewer = useSyncExternalStore(noSubscribe, viewerZone, serverZone)
  const wanted = zoneState ?? viewer
  const tz = safeTimeZone(wanted)
  if (tz !== wanted) warnOnce(`date-time-input-zone:${wanted}`, `DateTimeInput: unknown time zone "${wanted}", using UTC.`)
  const zoneLocked = timeZoneProp !== undefined && !onTimeZoneChange
  if (showTimeZone && zoneLocked) warnOnce('date-time-input-zone-handler', 'DateTimeInput: `timeZone` is controlled without `onTimeZoneChange`, so the time zone select cannot change it.')

  const key = value ? value.getTime() : null
  const [stored, setStored] = useState<Stored>(() => empty(key))
  // A value that this input did not emit (an outside change) drops the partial draft (React's prev-prop pattern).
  const draft = stored.value === key ? stored : empty(key)
  if (draft !== stored) setStored(draft)
  const wall = toWallTime(value, tz)
  const shown: Draft = wall ? { date: localDate(wall), time: hhmm(wall) } : draft

  const update = (next: Draft) => {
    const w = toWall(next.date, next.time)
    const out = w && fromWallTime(w, tz)
    setStored({ ...next, value: out ? out.getTime() : null })
    if (w || value) setValue(out)
  }

  const changeZone = (next: string | null) => {
    if (!next || next === tz || zoneLocked) return
    // Keep the wall-clock time the user typed; the instant moves with the zone.
    if (wall) setValue(fromWallTime(wall, next))
    setZone(next)
  }

  const shownWall = toWall(shown.date, shown.time || '00:00')
  const at = value ?? (shownWall && fromWallTime(shownWall, tz))
  const offset = at ? utcOffset(tz, at) : null
  const zoneText = [offset, showTimeZone ? null : tz].filter(Boolean).join(' ')
  // min/max are instants: the DatePicker gets their calendar days in `tz`, the time input their time on that day.
  const minWall = toWallTime(min, tz)
  const maxWall = toWallTime(max, tz)
  const outOfRange = !!value && ((!!minWall && value < min!) || (!!maxWall && value > max!))
  const isInvalid = !!wired['aria-invalid'] || outOfRange
  const isDisabled = !!wired.disabled

  return (
    <div
      {...rest}
      role="group"
      id={wired.id}
      aria-label={wired['aria-label']}
      aria-labelledby={wired['aria-labelledby']}
      aria-describedby={wired['aria-describedby']}
      className={cn('flex flex-wrap items-center gap-2', className)}
    >
      <HiddenInput name={wired.name} value={value ? (toIso(value) ?? '') : ''} disabled={isDisabled} />
      <FieldReset>
        <DatePicker
          aria-label={labels.date}
          value={shown.date}
          onValueChange={(date) => update({ ...shown, date, time: shown.time || (date ? nextFullHour(tz) : '') })}
          locale={locale}
          min={minWall ? localDate(minWall) : undefined}
          max={maxWall ? localDate(maxWall) : undefined}
          disabled={isDisabled}
          invalid={isInvalid}
        />
        <TimeInput
          aria-label={labels.time}
          aria-describedby={zoneText ? offsetId : undefined}
          value={shown.time}
          onValueChange={(time) => update({ ...shown, time })}
          min={sameDay(minWall, shown.date) ? hhmm(minWall!) : undefined}
          max={sameDay(maxWall, shown.date) ? hhmm(maxWall!) : undefined}
          disabled={isDisabled}
          required={wired.required || undefined}
          invalid={isInvalid}
          className="w-auto"
        />
        {showTimeZone && (
          <div className="min-w-56">
            <TimezoneSelect aria-label={labels.timeZone} value={tz} onValueChange={changeZone} disabled={isDisabled} />
          </div>
        )}
      </FieldReset>
      {zoneText && (
        <span key={zoneText} id={offsetId} translate="no" dir="ltr" className="text-sm text-fg-muted">
          {zoneText}
        </span>
      )}
    </div>
  )
}
