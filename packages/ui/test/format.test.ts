import { describe, expect, it } from 'vitest'
import { formatBytes, formatDate, formatDateTime, formatNumber, formatRelativeTime, getInitials, toIso } from '../src/utils'

const now = new Date('2026-01-15T12:00:00Z')
const en = { locale: 'en-US' }

describe('formatters', () => {
  it('formats dates in a given zone', () => {
    expect(formatDate('2026-01-05T12:00:00Z', { ...en, timeZone: 'UTC' })).toBe('Jan 5, 2026')
    expect(formatDateTime(Date.UTC(2026, 0, 5, 14, 30), { ...en, timeZone: 'UTC' })).toMatch(/Jan 5, 2026.*2:30\sPM/)
    expect(formatDate('nope')).toBe('')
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
