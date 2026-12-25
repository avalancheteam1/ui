'use client'

import { useSyncExternalStore, type ComponentProps } from 'react'
import { useLocale } from './labels'
import { formatDate, formatDateTime, formatRelativeTime, toIso } from './utils'

const MINUTE = 60_000

// One timer for all instances on the page.
const listeners = new Set<() => void>()
let timer: ReturnType<typeof setInterval> | undefined
const tick = () => listeners.forEach((l) => l())
function subscribe(listener: () => void) {
  listeners.add(listener)
  timer ??= setInterval(tick, MINUTE)
  return () => {
    listeners.delete(listener)
    if (listeners.size) return
    clearInterval(timer)
    timer = undefined
  }
}
// Whole minutes: the snapshot has to stay the same between two renders.
const currentMinute = () => Math.floor(Date.now() / MINUTE)
const onServer = () => null

export interface RelativeTimeProps extends Omit<ComponentProps<'time'>, 'dateTime' | 'children'> {
  /** A `Date`, an ISO string or a timestamp. An invalid one renders an empty `<time>`. */
  date: Date | string | number
  /** From this many days away the date is shown instead ("Jan 5, 2026"). Default: always relative. */
  maxDays?: number
  /** BCP 47 locale. Default: the `LabelsProvider` locale. */
  locale?: string
}

/** "3 hours ago" as a `<time>`, with the full date and time in the title. The server renders the date, the browser the relative text, updated every minute. */
export function RelativeTime({ date, maxDays = Infinity, locale: localeProp, ...props }: RelativeTimeProps) {
  const contextLocale = useLocale()
  const locale = localeProp ?? contextLocale
  const now = useSyncExternalStore<number | null>(subscribe, currentMinute, onServer)
  const iso = toIso(date)
  // Server and browser can sit in different time zones: until hydration everything is UTC.
  let text = formatDate(date, { locale, ...(now === null && { timeZone: 'UTC' }) })
  if (iso && now !== null) {
    const minute = Math.floor(Date.parse(iso) / MINUTE)
    if (Math.abs(minute - now) < maxDays * 1440) text = formatRelativeTime(minute * MINUTE, { now: now * MINUTE, locale })
  }
  return (
    <time title={now === null ? undefined : formatDateTime(date, { locale }) || undefined} {...props} dateTime={iso}>
      <span key={text}>{text}</span>
    </time>
  )
}
