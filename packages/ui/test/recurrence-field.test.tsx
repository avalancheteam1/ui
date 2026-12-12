import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { formatRRule, parseRRule, RecurrenceField, summarizeRRule } from '../src/recurrence-field'

describe('RRULE helpers', () => {
  it.each([
    'FREQ=DAILY;INTERVAL=1',
    'FREQ=WEEKLY;INTERVAL=1;BYDAY=MO,WE',
    'FREQ=WEEKLY;INTERVAL=2;BYDAY=TU;COUNT=6',
    'FREQ=MONTHLY;INTERVAL=3;BYMONTHDAY=15;UNTIL=20251231',
    'FREQ=YEARLY;INTERVAL=1',
  ])('round-trips %s', (rule) => {
    expect(formatRRule(parseRRule(rule))).toBe(rule)
  })

  it('handles null, junk and unknown parts', () => {
    expect(formatRRule(parseRRule(null))).toBeNull()
    expect(formatRRule(parseRRule('FREQ=HOURLY'))).toBeNull()
    expect(formatRRule(parseRRule('RRULE:FREQ=DAILY;WKST=MO'))).toBe('FREQ=DAILY;INTERVAL=1')
  })

  it('summarises', () => {
    expect(summarizeRRule('FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE', 'en-US')).toBe('Every 2 weeks on Mon, Wed')
    expect(summarizeRRule(null)).toBe('Does not repeat')
  })
})

describe('RecurrenceField', () => {
  it('emits an RRULE when toggling a weekday and changing the end', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<RecurrenceField value="FREQ=WEEKLY;INTERVAL=1;BYDAY=MO" locale="en-US" onValueChange={onValueChange} />)
    await user.click(screen.getByRole('button', { name: 'Wed' }))
    expect(onValueChange).toHaveBeenLastCalledWith('FREQ=WEEKLY;INTERVAL=1;BYDAY=MO,WE')
    await user.selectOptions(screen.getByLabelText('Ends'), 'count')
    expect(onValueChange).toHaveBeenLastCalledWith('FREQ=WEEKLY;INTERVAL=1;BYDAY=MO;COUNT=5')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Repeat' }), 'none')
    expect(onValueChange).toHaveBeenLastCalledWith(null)
  })
})

describe('malformed locale', () => {
  it('summarizeRRule falls back instead of throwing', () => {
    expect(summarizeRRule('FREQ=WEEKLY;BYDAY=MO', 'en_US')).toContain('Mon')
  })
})
