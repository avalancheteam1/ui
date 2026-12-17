import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DonutChart, LineChart } from '../src/chart'
import { formatRRule, parseRRule, RecurrenceField, summarizeRRule } from '../src/recurrence-field'
import { ImageExportButtons } from '../src/image-export-buttons'
import { MonthCalendar } from '../src/month-calendar'
import { WorldMap } from '../src/world-map'
import { useRangePresets } from '../src/date-range-picker'

describe('RRULE UNTIL in UTC form', () => {
  it('writes the end of the local day as a UTC date-time and reads it back to the same local date', () => {
    const rule = formatRRule({ freq: 'weekly', interval: 1, byDay: ['MO'], monthDay: 1, until: '20261231' }, { until: 'utc' })!
    expect(rule).toMatch(/UNTIL=\d{8}T\d{6}Z$/)
    expect(parseRRule(rule).until).toBe('20261231')
  })
  it('keeps the date form by default and reads both', () => {
    expect(formatRRule({ freq: 'daily', interval: 1, byDay: [], monthDay: 1, until: '20261231' })).toBe('FREQ=DAILY;INTERVAL=1;UNTIL=20261231')
    expect(parseRRule('FREQ=DAILY;UNTIL=20261231').until).toBe('20261231')
    expect(parseRRule('FREQ=DAILY;UNTIL=garbage').until).toBeUndefined()
  })
  it('RecurrenceField with untilFormat utc emits the UTC form when the end date is picked', async () => {
    const onValueChange = vi.fn()
    render(<RecurrenceField value="FREQ=DAILY;INTERVAL=1;UNTIL=20260601" untilFormat="utc" onValueChange={onValueChange} />)
    const date = screen.getByLabelText('End date')
    fireEvent.change(date, { target: { value: '2026-07-01' } })
    expect(onValueChange.mock.calls.at(-1)![0]).toMatch(/UNTIL=\d{8}T\d{6}Z$/)
  })
  it('end-of-day-utc writes the picked date at 23:59:59 UTC and reads back the same date', async () => {
    const rule = formatRRule({ freq: 'daily', interval: 1, byDay: [], until: '20261231' }, { until: 'end-of-day-utc' })!
    expect(rule).toBe('FREQ=DAILY;INTERVAL=1;UNTIL=20261231T235959Z')
    expect(parseRRule(rule).until).toBe('20261231')
    const onValueChange = vi.fn()
    render(<RecurrenceField value="FREQ=DAILY;INTERVAL=1;UNTIL=20260601T235959Z" untilFormat="end-of-day-utc" onValueChange={onValueChange} />)
    const date = screen.getByLabelText('End date')
    expect(date).toHaveValue('2026-06-01')
    fireEvent.change(date, { target: { value: '2026-07-01' } })
    expect(onValueChange).toHaveBeenLastCalledWith('FREQ=DAILY;INTERVAL=1;UNTIL=20260701T235959Z')
  })
})

describe('RRULE monthly without BYMONTHDAY', () => {
  it('keeps a monthly rule without a day of month, so the day comes from DTSTART', () => {
    expect(parseRRule('FREQ=MONTHLY;INTERVAL=1').monthDay).toBeUndefined()
    expect(formatRRule(parseRRule('FREQ=MONTHLY;INTERVAL=1'))).toBe('FREQ=MONTHLY;INTERVAL=1')
    expect(summarizeRRule('FREQ=MONTHLY;INTERVAL=1')).toBe('Every month')
  })
  it('switching to monthly adds no BYMONTHDAY, and clearing the day removes it', async () => {
    const onValueChange = vi.fn()
    const { rerender } = render(<RecurrenceField value="FREQ=WEEKLY;INTERVAL=1" onValueChange={onValueChange} />)
    fireEvent.change(screen.getByRole('combobox', { name: 'Repeat' }), { target: { value: 'monthly' } })
    expect(onValueChange).toHaveBeenLastCalledWith('FREQ=MONTHLY;INTERVAL=1')
    rerender(<RecurrenceField value="FREQ=MONTHLY;INTERVAL=1;BYMONTHDAY=5" onValueChange={onValueChange} />)
    fireEvent.change(screen.getByRole('spinbutton', { name: 'On day' }), { target: { value: '' } })
    expect(onValueChange).toHaveBeenLastCalledWith('FREQ=MONTHLY;INTERVAL=1')
  })
})

describe('ImageExportButtons copyMaxWidth', () => {
  it('copies scaled down to copyMaxWidth while the download keeps pngWidth', async () => {
    const mod = await import('../src/internal/image-export')
    const copy = vi.spyOn(mod, 'copyPng').mockResolvedValue(undefined)
    vi.spyOn(mod, 'canCopyImage').mockReturnValue(true)
    render(<ImageExportButtons svg="<svg/>" filename="f" pngWidth={4000} copyMaxWidth={1500} />)
    await userEvent.click(screen.getByRole('button', { name: 'Copy image' }))
    expect(copy).toHaveBeenCalledWith('<svg/>', 1500)
  })
})

function Presets() {
  const presets = useRangePresets(['thisMonth', 'lastQuarter', 'thisYear'])
  return <ul>{presets.map((p) => {
    const v = typeof p.value === 'function' ? p.value() : p.value
    return <li key={p.id} data-testid={p.id}>{`${p.label}|${v.from!.getDate()}|${v.to!.getDate()}|${v.from!.getMonth()}|${v.to!.getMonth()}`}</li>
  })}</ul>
}

describe('useRangePresets', () => {
  it('returns calendar-aligned ranges with ids and labels', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 4, 15))
    render(<Presets />)
    expect(screen.getByTestId('thisMonth')).toHaveTextContent('This month|1|31|4|4')
    expect(screen.getByTestId('lastQuarter')).toHaveTextContent('Last quarter|1|31|0|2')
    expect(screen.getByTestId('thisYear')).toHaveTextContent('This year|1|31|0|11')
    vi.useRealTimers()
  })
})

describe('MonthCalendar cat tones and tooltip', () => {
  it('uses a cat tone for the chip and a custom tooltip', () => {
    render(<MonthCalendar month={new Date(2026, 4, 1)} events={[{ id: '1', date: new Date(2026, 4, 10), label: 'Meetup', tone: 'cat-3', tooltip: 'Meetup at 18:00, Vienna' }]} />)
    const chip = screen.getByTitle('Meetup at 18:00, Vienna')
    expect(chip).toHaveClass('bg-tone-cat-3-soft')
  })
})

describe('WorldMap busy and empty', () => {
  it('announces loading and the empty state, loading first', () => {
    const { container, rerender } = render(<WorldMap busy />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading map data…')
    expect(container.firstElementChild).toHaveAttribute('aria-busy', 'true')
    rerender(<WorldMap empty />)
    expect(screen.getByRole('status')).toHaveTextContent('No data to show yet.')
    rerender(<WorldMap busy empty />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading map data…')
    rerender(<WorldMap />)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})

describe('Charts', () => {
  const data = [{ x: 'a', v: 1 }, { x: 'b', v: 2 }]
  it('LineChart with a legend, reference line and connectNulls still renders its data table', () => {
    render(<LineChart aria-label="Growth" data={data} xKey="x" series={[{ key: 'v', label: 'Visits' }]} legend connectNulls referenceLines={[{ value: 1.5, label: 'Target' }]} />)
    expect(screen.getByRole('img', { name: 'Growth' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Visits' })).toBeInTheDocument()
  })
  it('LineChart accepts more series than the palette has colours', () => {
    const series = Array.from({ length: 12 }, (_, i) => ({ key: `s${i}`, label: `S${i}` }))
    const rows = [{ x: 'a', ...Object.fromEntries(series.map((s, i) => [s.key, i])) }]
    render(<LineChart aria-label="Many" data={rows} xKey="x" series={series} />)
    expect(screen.getAllByRole('columnheader')).toHaveLength(13)
  })
  it('DonutChart lists slices with their share and drops non-positive ones', () => {
    render(<DonutChart aria-label="Split" data={[{ key: 'a', label: 'Alpha', value: 3 }, { key: 'b', label: 'Beta', value: 1 }, { key: 'c', label: 'Zero', value: 0 }, { key: 'd', label: 'Bad', value: NaN }]} />)
    expect(screen.getByRole('img', { name: 'Split' })).toBeInTheDocument()
    expect(screen.getByText('75%')).toBeInTheDocument()
    expect(screen.getByText('25%')).toBeInTheDocument()
    expect(screen.queryByText('Zero')).not.toBeInTheDocument()
    expect(screen.queryByText('Bad')).not.toBeInTheDocument()
  })
  it('DonutChart with no data renders an empty table instead of throwing', () => {
    render(<DonutChart aria-label="Empty" data={[]} />)
    expect(screen.getByRole('img', { name: 'Empty' })).toBeInTheDocument()
  })
})
