import { describe, expect, it, vi } from 'vitest'
import { formatBytes, formatDate, formatDateTime, formatNumber, formatRelativeTime, getInitials, toIso } from '../src/utils'

const now = new Date('2026-01-15T12:00:00Z')
const en = { locale: 'en-US' }

describe('formatters', () => {
  it('uses the medium style of the locale, with 12 or 24 hours as the locale has it', () => {
    const at = Date.UTC(2026, 0, 5, 14, 30)
    expect(formatDate(at, { locale: 'en-GB', timeZone: 'UTC' })).toBe('5 Jan 2026')
    expect(formatDate(at, { ...en, timeZone: 'UTC' })).toBe('Jan 5, 2026')
    expect(formatDateTime(at, { locale: 'en-GB', timeZone: 'UTC' })).toBe('5 Jan 2026, 14:30')
    expect(formatDateTime(at, { ...en, timeZone: 'UTC' })).toBe('Jan 5, 2026, 2:30 PM')
    expect(formatDate('nope')).toBe('')
  })
  it('takes dateStyle and timeStyle', () => {
    const at = Date.UTC(2026, 0, 5, 14, 30, 7)
    expect(formatDate(at, { ...en, timeZone: 'UTC', dateStyle: 'long' })).toBe('January 5, 2026')
    expect(formatDateTime(at, { locale: 'en-GB', timeZone: 'UTC', timeStyle: 'medium' })).toBe('5 Jan 2026, 14:30:07')
  })
  it('without a locale uses the viewer locale, not English', () => {
    const Real = Intl.DateTimeFormat
    const used: unknown[] = []
    // A viewer whose runtime locale is Austrian German.
    const spy = vi.spyOn(Intl, 'DateTimeFormat').mockImplementation(function (locales?: string, options?: Intl.DateTimeFormatOptions) {
      if (locales === undefined && options === undefined) return { resolvedOptions: () => ({ locale: 'de-AT' }) }
      used.push(locales)
      return new Real(locales, options)
    } as never)
    formatDate(0)
    formatDateTime(0)
    spy.mockRestore()
    expect(used).toEqual([undefined, undefined])
  })
  it('treats a malformed locale like no locale instead of throwing', () => {
    const bad = { locale: 'en_US' }
    const at = Date.UTC(2026, 0, 5, 14, 30)
    expect(formatDate(at, { ...bad, timeZone: 'UTC' })).toBe(formatDate(at, { timeZone: 'UTC' }))
    expect(formatDateTime(at, { ...bad, timeZone: 'UTC' })).toBe(formatDateTime(at, { timeZone: 'UTC' }))
    expect(formatRelativeTime(now.getTime() - 3600e3, { now, ...bad })).toBe(formatRelativeTime(now.getTime() - 3600e3, { now }))
    expect(formatNumber(1234.5, bad)).toBe(formatNumber(1234.5))
    expect(formatBytes(1536, bad)).toBe(formatBytes(1536))
  })
  it('relative time, past and future', () => {
    const at = (ms: number) => formatRelativeTime(now.getTime() + ms, { now, ...en })
    expect(at(0)).toBe('now')
    expect(at(-3 * 3600e3)).toBe('3 hours ago')
    expect(at(2 * 86400e3)).toBe('in 2 days')
    expect(at(-30 * 1000)).toBe('30 seconds ago')
    expect(at(-14 * 86400e3)).toBe('2 weeks ago')
    expect(at(-400 * 86400e3)).toBe('last year')
  })
  it('numbers', () => {
    expect(formatNumber(1234567, en)).toBe('1,234,567')
    expect(formatNumber(12400, { ...en, compact: true })).toBe('12K')
  })
  it('bytes', () => {
    expect(formatBytes(0, en)).toBe('0 B')
    expect(formatBytes(1023, en)).toBe('1,023 B')
    expect(formatBytes(1536, en)).toBe('1.5 KB')
    expect(formatBytes(5 * 1024 ** 2, en)).toBe('5 MB')
    expect(formatBytes(3 * 1024 ** 4, en)).toBe('3,072 GB')
  })
  it('initials', () => {
    expect(getInitials('ada lovelace')).toBe('AL')
    expect(getInitials('Ada Byron Lovelace')).toBe('AB')
    expect(getInitials('Ada Byron Lovelace', 3)).toBe('ABL')
    expect(getInitials('  ')).toBe('')
  })
})

describe('toIso', () => {
  it('gives an ISO string, or undefined for an invalid date', () => {
    expect(toIso(new Date(0))).toBe('1970-01-01T00:00:00.000Z')
    expect(toIso('2020-01-01T00:00:00Z')).toBe('2020-01-01T00:00:00.000Z')
    expect(toIso(new Date('nope'))).toBeUndefined()
  })
})
