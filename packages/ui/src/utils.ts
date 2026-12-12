import { clsx, type ClassValue } from 'clsx'
import { Children, createElement, type ReactNode } from 'react'
import { extendTailwindMerge } from 'tailwind-merge'
import { canonicalLocale } from './internal/locale'

// Teach tailwind-merge the theme.css keys, so e.g. `h-control-lg` overrides `h-control-md`
// and `shadow-card` is a shadow, not a shadow colour.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      spacing: ['control-xs', 'control-sm', 'control-md', 'control-lg'],
      radius: ['chip', 'control', 'button', 'pill', 'card'],
      text: ['display'],
      ease: ['t1'],
      shadow: ['card', 'overlay', 'glow'],
    },
  },
})

/** Merge class names; later Tailwind utilities win over earlier conflicting ones. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

type DateInput = Date | string | number
type Locale = { /** BCP 47 tag; default (and for a malformed tag) is the viewer's locale. */ locale?: string }
const toDate = (d: DateInput) => new Date(d)
/** ISO string for a `dateTime` attribute; invalid dates give `undefined` instead of throwing. */
export function toIso(date: DateInput): string | undefined {
  const d = toDate(date)
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString()
}

/** Short date ("Jan 5, 2026" in en-US, "5 Jan 2026" in en-GB; the locale's medium style) in the viewer's time zone. Invalid dates give ''. */
export function formatDate(date: DateInput, { locale, ...opts }: Intl.DateTimeFormatOptions & Locale = {}): string {
  const d = toDate(date)
  if (Number.isNaN(d.getTime())) return ''
  return new Intl.DateTimeFormat(canonicalLocale(locale), { dateStyle: 'medium', ...opts }).format(d)
}

/** Date and time ("Jan 5, 2026, 2:30 PM"; 12 or 24 hours as the locale has it) in the viewer's time zone. Invalid dates give ''. */
export function formatDateTime(date: DateInput, { locale, ...opts }: Intl.DateTimeFormatOptions & Locale = {}): string {
  const d = toDate(date)
  if (Number.isNaN(d.getTime())) return ''
  return new Intl.DateTimeFormat(canonicalLocale(locale), { dateStyle: 'medium', timeStyle: 'short', ...opts }).format(d)
}

const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 86400],
  ['month', 30 * 86400],
  ['week', 7 * 86400],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
  ['second', 1],
]

/** "3 hours ago", "in 2 days", "now". Picks the largest fitting unit; `now` is injectable for tests. */
export function formatRelativeTime(date: DateInput, { now = Date.now(), locale }: { now?: DateInput } & Locale = {}): string {
  const diffSeconds = Math.round((toDate(date).getTime() - toDate(now).getTime()) / 1000)
  if (Number.isNaN(diffSeconds)) return ''
  const abs = Math.abs(diffSeconds)
  const [unit, size] = RELATIVE_UNITS.find(([, s]) => abs >= s) ?? ['second', 1]
  return new Intl.RelativeTimeFormat(canonicalLocale(locale), { numeric: 'auto' }).format(Math.trunc(diffSeconds / size), unit)
}

/** Grouped number; `compact: true` gives "1.2K". Other Intl.NumberFormat options pass through. */
export function formatNumber(n: number, { locale, compact, ...opts }: Intl.NumberFormatOptions & Locale & { compact?: boolean } = {}): string {
  return new Intl.NumberFormat(canonicalLocale(locale), compact ? { notation: 'compact', ...opts } : opts).format(n)
}

/** File size with 1024-based B, KB, MB or GB and at most one decimal ("1.5 MB"). */
export function formatBytes(bytes: number, { locale }: Locale = {}): string {
  const i = bytes < 1024 ? 0 : Math.min(3, Math.floor(Math.log(bytes) / Math.log(1024)))
  const value = new Intl.NumberFormat(canonicalLocale(locale), { maximumFractionDigits: i === 0 ? 0 : 1 }).format(bytes / 1024 ** i)
  return `${value} ${['B', 'KB', 'MB', 'GB'][i]}`
}

/** Up to `max` initials from the first letters of the words ("Ada Lovelace" gives "AL"). */
export function getInitials(name: string, max = 2): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, max)
    .map((w) => [...w][0]!.toUpperCase())
    .join('')
}

/** True when the element renders right-to-left (reads the computed `direction`, so `dir` on any ancestor counts). */
export function isRtl(el: Element | null | undefined): boolean {
  return !!el && getComputedStyle(el).direction === 'rtl'
}

/**
 * Joins each run of consecutive string/number children into one keyed span (one flex item, like CSS does);
 * whitespace-only runs are dropped. Page translation detaches bare text nodes, which crashes React when a sibling
 * is added or removed, so a flex container with mixed children renders `textRuns(children)`.
 * Lives here, not in button.tsx: a module without 'use client' can be called from a Server Component.
 */
export function textRuns(children: ReactNode): ReactNode[] {
  const out: ReactNode[] = []
  let run = ''
  const flush = () => {
    if (run.trim()) out.push(createElement('span', { key: run }, run))
    run = ''
  }
  Children.toArray(children).forEach((child) => {
    if (typeof child === 'string' || typeof child === 'number') run += child
    else {
      flush()
      out.push(child)
    }
  })
  flush()
  return out
}
