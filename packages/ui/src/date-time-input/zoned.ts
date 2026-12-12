/**
 * Wall-clock time in an IANA zone <-> UTC instant, with Intl.DateTimeFormat only (no tz database of our own).
 * Pure and server-safe.
 */

/** A wall-clock date and time. `month` is 1-12. */
export interface WallTime {
  year: number
  month: number
  day: number
  hour: number
  minute: number
}

// A pure cache: this file is inlined into every entry that imports it, and a second copy only builds its formatters again.
const formatters = new Map<string, Intl.DateTimeFormat | null>()

function formatter(tz: string): Intl.DateTimeFormat | null {
  if (!formatters.has(tz)) {
    let f: Intl.DateTimeFormat | null = null
    try {
      f = new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        hourCycle: 'h23',
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        second: 'numeric',
        era: 'short',
      })
    } catch {
      // Unknown zone (RangeError): callers fall back to UTC.
    }
    formatters.set(tz, f)
  }
  return formatters.get(tz)!
}

/** `tz` if the runtime knows it, else `'UTC'`. */
export function safeTimeZone(tz: string | null | undefined): string {
  return tz && formatter(tz) ? tz : 'UTC'
}

/** UTC milliseconds of a wall time read as if it were UTC (years below 100 stay as given). */
function asUtc(year: number, month: number, day: number, hour: number, minute: number, second = 0): number {
  const d = new Date(0)
  d.setUTCFullYear(year, month - 1, day)
  d.setUTCHours(hour, minute, second, 0)
  return d.getTime()
}

/** Wall time incl. seconds, as UTC milliseconds, of the instant `ms` in `tz`. */
function wallMs(ms: number, tz: string): number {
  const parts: Record<string, string> = {}
  for (const p of formatter(tz)!.formatToParts(ms)) parts[p.type] = p.value
  const year = parts.era === 'BC' || parts.era === 'B' ? 1 - +parts.year! : +parts.year!
  return asUtc(year, +parts.month!, +parts.day!, +parts.hour! % 24, +parts.minute!, +parts.second!)
}

/** Offset of `tz` from UTC at `ms`, in milliseconds (positive east of Greenwich). */
function offsetMs(ms: number, tz: string): number {
  const whole = Math.floor(ms / 1000) * 1000
  return wallMs(whole, tz) - whole
}

/** The wall-clock time of `instant` in `timeZone` (unknown zone: UTC). Invalid Date, or a wall time past the `Date` range, gives null. */
export function toWallTime(instant: Date | null | undefined, timeZone: string): WallTime | null {
  if (!(instant instanceof Date) || Number.isNaN(instant.getTime())) return null
  const w = new Date(wallMs(instant.getTime(), safeTimeZone(timeZone)))
  if (Number.isNaN(w.getTime())) return null
  return { year: w.getUTCFullYear(), month: w.getUTCMonth() + 1, day: w.getUTCDate(), hour: w.getUTCHours(), minute: w.getUTCMinutes() }
}

const DAY = 86_400_000

/**
 * The instant at which the wall clock in `timeZone` (unknown zone: UTC) shows `wall`. Same rules as Temporal's
 * `'compatible'` disambiguation:
 * - a time in a spring-forward gap (does not exist) moves forward by the gap: 02:30 on the day Vienna jumps
 *   from 02:00 to 03:00 gives 03:30 local time;
 * - a time in a fall-back overlap (happens twice) is the earlier one, still on the summer offset.
 * Fields that are not finite, or a wall time at the edge of the `Date` range (+-8.64e15 ms), give null.
 */
export function fromWallTime(wall: WallTime, timeZone: string): Date | null {
  const { year, month, day, hour, minute } = wall
  if (![year, month, day, hour, minute].every(Number.isFinite)) return null
  const tz = safeTimeZone(timeZone)
  const t = asUtc(year, month, day, hour, minute)
  if (Number.isNaN(t)) return null
  let ms: number
  try {
    // Offsets a day before and after cover any single transition around `t`.
    const before = offsetMs(t - DAY, tz)
    const after = offsetMs(t + DAY, tz)
    const hits = [t - before, t - after].filter((u) => wallMs(u, tz) === t)
    // Two hits: overlap, take the earlier. None: gap, the pre-transition offset lands after it.
    ms = hits.length ? Math.min(...hits) : t - before
  } catch {
    // ponytail: formatToParts throws (RangeError) past the Date range, so the last day there gives null.
    return null
  }
  const d = new Date(ms)
  return Number.isNaN(d.getTime()) ? null : d
}

