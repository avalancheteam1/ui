import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { DateTimeInput } from '../src/date-time-input'
import { fromWallTime, safeTimeZone, toWallTime } from '../src/date-time-input/zoned'
import { Field } from '../src/field'

const wall = (year: number, month: number, day: number, hour: number, minute: number) => ({ year, month, day, hour, minute })
const iso = (d: Date | null) => d?.toISOString() ?? null

describe('zoned conversion', () => {
  it('converts a plain wall time in winter and summer', () => {
    expect(iso(fromWallTime(wall(2027, 3, 1, 18, 0), 'Europe/Vienna'))).toBe('2027-03-01T17:00:00.000Z')
    expect(iso(fromWallTime(wall(2027, 7, 1, 18, 0), 'Europe/Vienna'))).toBe('2027-07-01T16:00:00.000Z')
    expect(iso(fromWallTime(wall(2027, 1, 15, 9, 30), 'America/New_York'))).toBe('2027-01-15T14:30:00.000Z')
    expect(iso(fromWallTime(wall(2027, 1, 15, 9, 30), 'UTC'))).toBe('2027-01-15T09:30:00.000Z')
  })

  it('handles :30 and :45 offsets', () => {
    expect(iso(fromWallTime(wall(2027, 3, 1, 12, 0), 'Asia/Kolkata'))).toBe('2027-03-01T06:30:00.000Z')
    expect(iso(fromWallTime(wall(2027, 3, 1, 12, 0), 'Asia/Kathmandu'))).toBe('2027-03-01T06:15:00.000Z')
    expect(iso(fromWallTime(wall(2027, 7, 1, 12, 0), 'Australia/Adelaide'))).toBe('2027-07-01T02:30:00.000Z')
    expect(toWallTime(new Date('2027-03-01T06:15:00Z'), 'Asia/Kathmandu')).toEqual(wall(2027, 3, 1, 12, 0))
  })

  it('moves a time in the spring-forward gap forward by the gap', () => {
    // Vienna 2027-03-28: 02:00 jumps to 03:00, so 02:30 does not exist and becomes 03:30 CEST.
    expect(iso(fromWallTime(wall(2027, 3, 28, 2, 30), 'Europe/Vienna'))).toBe('2027-03-28T01:30:00.000Z')
    expect(toWallTime(fromWallTime(wall(2027, 3, 28, 2, 30), 'Europe/Vienna'), 'Europe/Vienna')).toEqual(wall(2027, 3, 28, 3, 30))
    // New York 2027-03-14: 02:30 does not exist and becomes 03:30 EDT.
    expect(iso(fromWallTime(wall(2027, 3, 14, 2, 30), 'America/New_York'))).toBe('2027-03-14T07:30:00.000Z')
    // Edges of the gap.
    expect(iso(fromWallTime(wall(2027, 3, 28, 1, 59), 'Europe/Vienna'))).toBe('2027-03-28T00:59:00.000Z')
    expect(iso(fromWallTime(wall(2027, 3, 28, 3, 0), 'Europe/Vienna'))).toBe('2027-03-28T01:00:00.000Z')
  })

  it('picks the earlier instant in the fall-back overlap', () => {
    // Vienna 2027-10-31: 03:00 CEST goes back to 02:00 CET, so 02:30 happens twice; the first is 00:30Z.
    expect(iso(fromWallTime(wall(2027, 10, 31, 2, 30), 'Europe/Vienna'))).toBe('2027-10-31T00:30:00.000Z')
    // Both instants read back as 02:30.
    expect(toWallTime(new Date('2027-10-31T01:30:00Z'), 'Europe/Vienna')).toEqual(wall(2027, 10, 31, 2, 30))
    expect(iso(fromWallTime(wall(2027, 11, 7, 1, 30), 'America/New_York'))).toBe('2027-11-07T05:30:00.000Z')
    // Lord Howe shifts by 30 minutes.
    expect(iso(fromWallTime(wall(2027, 4, 4, 1, 45), 'Australia/Lord_Howe'))).toBe('2027-04-03T14:45:00.000Z')
  })

  it('round-trips every quarter hour of a DST day', () => {
    for (const tz of ['Europe/Vienna', 'America/New_York', 'Australia/Lord_Howe', 'Asia/Kathmandu']) {
      for (let m = 0; m < 48 * 60; m += 15) {
        const instant = new Date(Date.UTC(2027, 9, 30, 0, m))
        const back = fromWallTime(toWallTime(instant, tz)!, tz)!
        // Overlap times map to the earlier instant, so `back` is never later and at most the shift earlier.
        expect(instant.getTime() - back.getTime()).toBeGreaterThanOrEqual(0)
        expect(instant.getTime() - back.getTime()).toBeLessThanOrEqual(3_600_000)
        expect(toWallTime(back, tz)).toEqual(toWallTime(instant, tz))
      }
    }
  })

  it('falls back to UTC for an unknown zone and returns null for bad input', () => {
    expect(safeTimeZone('Mars/Olympus')).toBe('UTC')
    expect(safeTimeZone('')).toBe('UTC')
    expect(safeTimeZone('Europe/Vienna')).toBe('Europe/Vienna')
    expect(iso(fromWallTime(wall(2027, 3, 1, 18, 0), 'Mars/Olympus'))).toBe('2027-03-01T18:00:00.000Z')
    expect(toWallTime(new Date('2027-03-01T18:00:00Z'), 'Mars/Olympus')).toEqual(wall(2027, 3, 1, 18, 0))
    expect(toWallTime(new Date('nope'), 'UTC')).toBeNull()
    expect(toWallTime(null, 'UTC')).toBeNull()
    expect(fromWallTime(wall(2027, 3, 1, Number.NaN, 0), 'UTC')).toBeNull()
  })

  it('returns null at the edge of the Date range instead of throwing', () => {
    expect(() => fromWallTime(wall(275760, 9, 13, 0, 0), 'Asia/Tokyo')).not.toThrow()
    expect(fromWallTime(wall(275760, 9, 13, 0, 0), 'Asia/Tokyo')).toBeNull()
    expect(fromWallTime(wall(275761, 1, 1, 0, 0), 'Asia/Tokyo')).toBeNull()
    // The wall time 09:00 on 275760-09-13 is past the range, so there is no WallTime with NaN fields.
    expect(toWallTime(new Date(8.64e15), 'Asia/Tokyo')).toBeNull()
    expect(toWallTime(new Date(8.64e15), 'UTC')).toEqual(wall(275760, 9, 13, 0, 0))
  })
})

const deadline = new Date('2027-03-01T17:00:00Z')
const timeBox = () => screen.getByLabelText('Time') as HTMLInputElement

async function typeDate(value: string) {
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: /^Date/ }))
  const input = await screen.findByLabelText('Date', { selector: 'input' })
  fireEvent.change(input, { target: { value } })
}

describe('DateTimeInput', () => {
  it('shows the value as wall-clock time in the zone, with its offset', () => {
    render(<DateTimeInput aria-label="Deadline" value={deadline} timeZone="Europe/Vienna" locale="en-US" />)
    expect(timeBox().value).toBe('18:00')
    expect(screen.getByRole('button', { name: /Mar 1, 2027/ })).toBeInTheDocument()
    expect(screen.getByText('UTC+01:00 Europe/Vienna')).toHaveAttribute('translate', 'no')
    expect(timeBox()).toHaveAccessibleDescription('UTC+01:00 Europe/Vienna')
  })

  it('round-trips value -> display -> value when the time is edited', () => {
    const onValueChange = vi.fn()
    render(<DateTimeInput aria-label="Deadline" defaultValue={deadline} timeZone="Asia/Kolkata" onValueChange={onValueChange} />)
    expect(timeBox().value).toBe('22:30')
    fireEvent.change(timeBox(), { target: { value: '22:31' } })
    fireEvent.change(timeBox(), { target: { value: '22:30' } })
    expect(onValueChange).toHaveBeenLastCalledWith(deadline)
    fireEvent.change(timeBox(), { target: { value: '09:15' } })
    expect(iso(onValueChange.mock.lastCall![0])).toBe('2027-03-01T03:45:00.000Z')
    expect(timeBox().value).toBe('09:15')
  })

  it('stays null until both date and time are set, then emits the instant', async () => {
    const onValueChange = vi.fn()
    render(<DateTimeInput aria-label="Deadline" timeZone="Europe/Vienna" onValueChange={onValueChange} />)
    fireEvent.change(timeBox(), { target: { value: '18:00' } })
    expect(onValueChange).not.toHaveBeenCalled()
    expect(timeBox().value).toBe('18:00')
    await typeDate('2027-03-01')
    expect(iso(onValueChange.mock.lastCall![0])).toBe('2027-03-01T17:00:00.000Z')
    fireEvent.change(timeBox(), { target: { value: '' } })
    expect(onValueChange).toHaveBeenLastCalledWith(null)
  })

  it('is controlled: shows the prop and follows outside resets', () => {
    const { rerender } = render(<DateTimeInput aria-label="Deadline" value={deadline} timeZone="UTC" />)
    fireEvent.change(timeBox(), { target: { value: '09:00' } })
    expect(timeBox().value).toBe('17:00')
    rerender(<DateTimeInput aria-label="Deadline" value={null} timeZone="UTC" />)
    expect(timeBox().value).toBe('')
  })

  it('drops a partial draft when the value changes from outside', async () => {
    const { rerender } = render(<DateTimeInput aria-label="Deadline" value={null} timeZone="UTC" locale="en-US" />)
    fireEvent.change(timeBox(), { target: { value: '09:00' } })
    expect(timeBox().value).toBe('09:00')
    rerender(<DateTimeInput aria-label="Deadline" value={deadline} timeZone="UTC" locale="en-US" />)
    rerender(<DateTimeInput aria-label="Deadline" value={null} timeZone="UTC" locale="en-US" />)
    expect(timeBox().value).toBe('')
  })

  it('fills an empty time with the current time rounded up to the full hour when a date is picked', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2027-03-01T10:48:00Z')) // 11:48 in Vienna
    const onValueChange = vi.fn()
    render(<DateTimeInput aria-label="Deadline" timeZone="Europe/Vienna" onValueChange={onValueChange} />)
    await typeDate('2027-03-05')
    expect(timeBox().value).toBe('12:00')
    expect(iso(onValueChange.mock.lastCall![0])).toBe('2027-03-05T11:00:00.000Z')
    vi.useRealTimers()
  })

  it('keeps a time the user already entered when a date is picked', async () => {
    render(<DateTimeInput aria-label="Deadline" timeZone="UTC" />)
    fireEvent.change(timeBox(), { target: { value: '18:15' } })
    await typeDate('2027-03-05')
    expect(timeBox().value).toBe('18:15')
  })

  it('keeps the date when the user clears the time', async () => {
    function Demo() {
      const [value, setValue] = useState<Date | null>(deadline)
      return <DateTimeInput aria-label="Deadline" value={value} onValueChange={setValue} timeZone="UTC" locale="en-US" />
    }
    render(<Demo />)
    fireEvent.change(timeBox(), { target: { value: '' } })
    expect(screen.getByRole('button', { name: /^Date: Mar 1, 2027/ })).toBeInTheDocument()
  })

  it('bounds by instants in the zone: days by the zoned day, the time on the boundary day', async () => {
    // 2027-03-01T20:00Z is already Mar 2, 05:00 in Tokyo.
    const min = new Date('2027-03-01T20:00:00Z')
    const max = new Date('2027-03-10T14:30:00Z')
    const { rerender } = render(<DateTimeInput aria-label="Deadline" value={new Date('2027-03-02T01:00:00Z')} timeZone="Asia/Tokyo" locale="en-US" min={min} max={max} />)
    expect(timeBox()).toHaveAttribute('min', '05:00')
    expect(timeBox()).not.toHaveAttribute('max')
    expect(timeBox()).not.toHaveAttribute('aria-invalid')
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: /^Date/ }))
    expect(await screen.findByRole('button', { name: /March 1, 2027$/ })).toBeDisabled()
    expect(screen.getByRole('button', { name: /March 2, 2027$/ })).toBeEnabled()
    await user.keyboard('{Escape}')
    // Before min on the boundary day: marked invalid on both parts.
    rerender(<DateTimeInput aria-label="Deadline" value={new Date('2027-03-01T19:00:00Z')} timeZone="Asia/Tokyo" locale="en-US" min={min} max={max} />)
    expect(timeBox()).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('button', { name: /^Date/ })).toHaveAttribute('aria-invalid', 'true')
    rerender(<DateTimeInput aria-label="Deadline" value={new Date('2027-03-10T12:00:00Z')} timeZone="Asia/Tokyo" locale="en-US" min={min} max={max} />)
    expect(timeBox()).toHaveAttribute('max', '23:30')
  })

  it('does not change the value from the select when the zone is controlled without onTimeZoneChange', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const onValueChange = vi.fn()
    const user = userEvent.setup()
    render(<DateTimeInput aria-label="Deadline" defaultValue={deadline} onValueChange={onValueChange} timeZone="Europe/Vienna" showTimeZone />)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('without `onTimeZoneChange`'))
    await user.click(screen.getByRole('combobox', { name: 'Time zone' }))
    await act(async () => {})
    await user.keyboard('Tokyo')
    await user.click(await screen.findByRole('option', { name: /Asia\/Tokyo/ }))
    expect(onValueChange).not.toHaveBeenCalled()
    expect(timeBox().value).toBe('18:00')
    warn.mockRestore()
  })

  it('uses UTC on the server without a timeZone', () => {
    const html = renderToString(<DateTimeInput aria-label="Deadline" value={deadline} />)
    expect(html).toContain('value="17:00"')
    expect(html).toContain('UTC+00:00 UTC')
  })

  it('treats an invalid Date as empty', () => {
    render(<DateTimeInput aria-label="Deadline" value={new Date('nope')} timeZone="UTC" name="d" />)
    expect(timeBox().value).toBe('')
  })

  it('falls back to UTC for an unknown zone without crashing', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(<DateTimeInput aria-label="Deadline" value={deadline} timeZone="Mars/Olympus" />)
    expect(timeBox().value).toBe('17:00')
    expect(screen.getByText('UTC+00:00 UTC')).toBeInTheDocument()
    warn.mockRestore()
  })

  it('submits the instant as an ISO UTC string, empty when empty', () => {
    const { container, rerender } = render(
      <form>
        <DateTimeInput aria-label="Deadline" name="deadline" value={deadline} timeZone="Europe/Vienna" />
      </form>,
    )
    const form = () => new FormData(container.querySelector('form')!)
    expect(form().getAll('deadline')).toEqual(['2027-03-01T17:00:00.000Z'])
    rerender(
      <form>
        <DateTimeInput aria-label="Deadline" name="deadline" value={null} timeZone="Europe/Vienna" />
      </form>,
    )
    expect(form().getAll('deadline')).toEqual([''])
  })

  it('keeps the typed wall-clock time when the zone changes, so the instant moves', async () => {
    function Demo() {
      const [value, setValue] = useState<Date | null>(deadline)
      const [tz, setTz] = useState('Europe/Vienna')
      return (
        <>
          <DateTimeInput aria-label="Deadline" value={value} onValueChange={setValue} timeZone={tz} onTimeZoneChange={setTz} showTimeZone />
          <output>{iso(value)}</output>
        </>
      )
    }
    const user = userEvent.setup()
    render(<Demo />)
    await user.click(screen.getByRole('combobox', { name: 'Time zone' }))
    await act(async () => {})
    await user.keyboard('Tokyo')
    await user.click(await screen.findByRole('option', { name: /Asia\/Tokyo/ }))
    expect(timeBox().value).toBe('18:00')
    expect(screen.getByRole('status')).toHaveTextContent('2027-03-01T09:00:00.000Z')
    // With the select shown, the offset text drops the zone name.
    expect(screen.getByText('UTC+09:00')).toBeInTheDocument()
  })

  it('takes label, description, error and name from a Field', () => {
    const { container } = render(
      <form>
        <Field label="Deadline" description="Organiser time" error="Too early" name="deadline">
          <DateTimeInput value={deadline} timeZone="UTC" />
        </Field>
      </form>,
    )
    const group = screen.getByRole('group', { name: 'Deadline' })
    expect(group).toHaveAccessibleDescription('Organiser time Too early')
    expect(timeBox()).toHaveAttribute('aria-invalid', 'true')
    expect(new FormData(container.querySelector('form')!).getAll('deadline')).toEqual(['2027-03-01T17:00:00.000Z'])
  })

  it('requires the time in a required Field, or with its own `required`', () => {
    const { rerender } = render(
      <Field label="Deadline" required>
        <DateTimeInput timeZone="UTC" />
      </Field>,
    )
    expect(timeBox()).toBeRequired()
    rerender(<DateTimeInput aria-label="Deadline" timeZone="UTC" required />)
    expect(timeBox()).toBeRequired()
    rerender(<DateTimeInput aria-label="Deadline" timeZone="UTC" />)
    expect(timeBox()).not.toBeRequired()
  })

  it('disables every part when the Field is disabled', () => {
    render(
      <Field label="Deadline" disabled>
        <DateTimeInput timeZone="UTC" showTimeZone />
      </Field>,
    )
    expect(timeBox()).toBeDisabled()
    expect(screen.getByRole('button', { name: /^Date/ })).toBeDisabled()
  })

  it('merges className and takes labels', () => {
    render(<DateTimeInput aria-label="Deadline" className="extra" timeZone="UTC" labels={{ time: 'Uhrzeit' }} />)
    expect(screen.getByRole('group', { name: 'Deadline' })).toHaveClass('extra')
    expect(screen.getByLabelText('Uhrzeit')).toBeInTheDocument()
  })
})
