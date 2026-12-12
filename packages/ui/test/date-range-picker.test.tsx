import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { DatePicker } from '../src/date-picker'
import { DateRangePicker, monthGrid } from '../src/date-range-picker'
import { Field } from '../src/field'
import { TimeInput } from '../src/time-input'

const d = (y: number, m: number, day: number) => new Date(y, m - 1, day)
const key = (date?: Date) => date && `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`

describe('monthGrid', () => {
  it('starts on Monday and pads to full weeks', () => {
    // March 2024 starts on a Friday: the first row begins Monday Feb 26 and the last ends Sunday Mar 31.
    const grid = monthGrid(2024, 3)
    expect(grid.every((week) => week.length === 7)).toBe(true)
    expect(key(grid[0]![0]!)).toBe('2024-2-26')
    expect(grid[0]![0]!.getDay()).toBe(1)
    expect(key(grid.at(-1)![6]!)).toBe('2024-3-31')
  })

  it('handles leap year February and month boundaries', () => {
    const leap = monthGrid(2024, 2).flat()
    expect(leap.some((x) => key(x) === '2024-2-29')).toBe(true)
    const plain = monthGrid(2023, 2).flat()
    expect(plain.some((x) => key(x) === '2023-2-29')).toBe(false)
    expect(plain.some((x) => key(x) === '2023-2-28')).toBe(true)
    // Feb 2021 starts on a Monday and has 28 days: exactly four weeks, no padding.
    const exact = monthGrid(2021, 2)
    expect(exact).toHaveLength(4)
    expect(key(exact[0]![0]!)).toBe('2021-2-1')
    expect(key(exact[3]![6]!)).toBe('2021-2-28')
  })

  it('rolls over the year boundary', () => {
    const grid = monthGrid(2025, 12).flat()
    expect(key(grid[0])).toBe('2025-12-1')
    expect(key(grid.at(-1))).toBe('2026-1-4')
  })
})

async function open(props: Partial<React.ComponentProps<typeof DateRangePicker>> = {}) {
  const user = userEvent.setup()
  const onChange = vi.fn()
  render(<DateRangePicker aria-label="Period" locale="en-US" weekStartsOn={1} defaultMonth={d(2024, 3, 1)} onValueChange={onChange} {...props} />)
  await user.click(screen.getByRole('button', { name: /Period/ }))
  await screen.findByRole('grid')
  return { user, onChange }
}

const day = (name: string) => screen.getByRole('button', { name: new RegExp(`${name}$`) })

describe('DateRangePicker', () => {
  it('renders Monday-first weekday headers for the month', async () => {
    await open()
    const headers = screen.getAllByRole('columnheader').map((h) => h.textContent)
    expect(headers).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'])
    expect(screen.getByText('March 2024')).toBeInTheDocument()
  })

  it('selects from then to and closes', async () => {
    const { user, onChange } = await open()
    await user.click(day('March 5, 2024'))
    expect(onChange).toHaveBeenLastCalledWith({ from: d(2024, 3, 5), to: undefined })
    await user.click(day('March 12, 2024'))
    expect(onChange).toHaveBeenLastCalledWith({ from: d(2024, 3, 5), to: d(2024, 3, 12) })
    await waitFor(() => expect(screen.queryByRole('grid')).not.toBeInTheDocument())
    expect(screen.getByRole('button', { name: /Mar 5, 2024 – Mar 12, 2024/ })).toBeInTheDocument()
  })

  it('swaps when the second click is earlier than the first', async () => {
    const { user, onChange } = await open()
    await user.click(day('March 20, 2024'))
    await user.click(day('March 8, 2024'))
    expect(onChange).toHaveBeenLastCalledWith({ from: d(2024, 3, 8), to: d(2024, 3, 20) })
  })

  it('previews the span while hovering before the second click', async () => {
    const { user } = await open()
    await user.click(day('March 5, 2024'))
    await user.hover(day('March 9, 2024'))
    const cell = (name: string) => day(name).closest('td')!
    expect(cell('March 7, 2024')).toHaveClass('bg-accent/25')
    expect(day('March 9, 2024')).toHaveClass('bg-accent')
    expect(cell('March 10, 2024')).not.toHaveClass('bg-accent/25')
    // Preview is visual only: aria-selected still reflects the committed value.
    expect(cell('March 7, 2024')).toHaveAttribute('aria-selected', 'false')
    await user.unhover(screen.getByRole('grid'))
    expect(cell('March 7, 2024')).not.toHaveClass('bg-accent/25')
  })

  it('starts a new range when one is already complete', async () => {
    const { user, onChange } = await open({ defaultValue: { from: d(2024, 3, 1), to: d(2024, 3, 3) } })
    await user.click(day('March 15, 2024'))
    expect(onChange).toHaveBeenLastCalledWith({ from: d(2024, 3, 15), to: undefined })
  })

  it('moves focus with arrow keys by day and week, across months', async () => {
    const { user } = await open({ defaultValue: { from: d(2024, 3, 1), to: d(2024, 3, 3) } })
    await waitFor(() => expect(day('March 1, 2024')).toHaveFocus())
    await user.keyboard('{ArrowRight}')
    expect(day('March 2, 2024')).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(day('March 9, 2024')).toHaveFocus()
    await user.keyboard('{ArrowUp}{ArrowLeft}{ArrowLeft}')
    expect(day('February 29, 2024')).toHaveFocus()
    expect(screen.getByText('February 2024')).toBeInTheDocument()
  })

  it('Enter selects the focused day', async () => {
    const { user, onChange } = await open({ defaultValue: { from: d(2024, 3, 1), to: d(2024, 3, 3) } })
    await waitFor(() => expect(day('March 1, 2024')).toHaveFocus())
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onChange).toHaveBeenLastCalledWith({ from: d(2024, 3, 8), to: undefined })
  })

  it('navigates months with the buttons', async () => {
    const { user } = await open()
    await user.click(screen.getByRole('button', { name: 'Next month' }))
    expect(screen.getByText('April 2024')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Previous month' }))
    await user.click(screen.getByRole('button', { name: 'Previous month' }))
    expect(screen.getByText('February 2024')).toBeInTheDocument()
  })

  it('applies a preset', async () => {
    const range = { from: d(2024, 1, 1), to: d(2024, 1, 31) }
    const { user, onChange } = await open({ presets: [{ label: 'January', value: range }] })
    await user.click(screen.getByRole('button', { name: 'January' }))
    expect(onChange).toHaveBeenLastCalledWith(range)
    await waitFor(() => expect(screen.queryByRole('grid')).not.toBeInTheDocument())
  })

  it('applies a preset given as a function', async () => {
    const { user, onChange } = await open({ presets: [{ label: 'Fixed', value: () => ({ from: d(2024, 3, 4), to: d(2024, 3, 6) }) }] })
    await user.click(screen.getByRole('button', { name: 'Fixed' }))
    expect(onChange).toHaveBeenLastCalledWith({ from: d(2024, 3, 4), to: d(2024, 3, 6) })
  })

  it('clears the value', async () => {
    const { user, onChange } = await open({ defaultValue: { from: d(2024, 3, 1), to: d(2024, 3, 3) } })
    await user.click(screen.getByRole('button', { name: 'Clear' }))
    expect(onChange).toHaveBeenLastCalledWith({})
  })

  it('does not open when disabled', async () => {
    const user = userEvent.setup()
    render(<DateRangePicker aria-label="Period" disabled />)
    await user.click(screen.getByRole('button', { name: /Period/ }))
    expect(screen.queryByRole('grid')).not.toBeInTheDocument()
  })
})

describe('DateRangePicker additions', () => {
  it('takes the week start from weekStartsOn and moves with Home/End', async () => {
    const { user } = await open({ weekStartsOn: 0 })
    expect(screen.getAllByRole('columnheader')[0]!.textContent).toBe('Sun')
    await user.click(day('March 6, 2024'))
    await user.keyboard('{Home}')
    expect(day('March 3, 2024')).toHaveFocus()
    await user.keyboard('{End}')
    expect(day('March 9, 2024')).toHaveFocus()
  })

  it('marks today and shows two typed date fields kept in sync', async () => {
    const t = new Date()
    const { user, onChange } = await open({ defaultMonth: t })
    expect(document.querySelector('[aria-current="date"]')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Start date'), '2024-03-04')
    expect(onChange).toHaveBeenLastCalledWith({ from: d(2024, 3, 4), to: undefined })
  })

  it('names the trigger by the Field label and its text', () => {
    render(
      <Field label="Stay" error="Required">
        <DateRangePicker locale="en-US" />
      </Field>,
    )
    const trigger = screen.getByRole('button', { name: /Stay/ })
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    // Label first, then the trigger itself (its own visible text).
    expect(trigger.getAttribute('aria-labelledby')).toBe(`${trigger.id}-label ${trigger.id}`)
  })
})

describe('DateRangePicker named presets', () => {
  const march = { from: d(2024, 3, 1), to: d(2024, 3, 30) }
  const presets = [
    { id: 'march', label: 'March', value: () => march },
    { id: 'all', label: 'All time', value: {} },
    { id: 'since', label: 'Since Feb', value: { from: d(2024, 2, 1) } },
    { label: 'No id', value: { from: d(2024, 3, 10), to: d(2024, 3, 12) } },
  ]
  const submitted = () => [...new FormData(document.querySelector('form')!).getAll('period')]

  it('reports the id and the evaluated range when a preset is chosen', async () => {
    const onPresetChange = vi.fn()
    const { user, onChange } = await open({ presets, onPresetChange })
    await user.click(screen.getByRole('button', { name: 'March' }))
    expect(onChange).toHaveBeenLastCalledWith(march)
    expect(onPresetChange).toHaveBeenLastCalledWith('march')
    await waitFor(() => expect(screen.queryByRole('grid')).not.toBeInTheDocument())
    const trigger = screen.getByRole('button', { name: 'Period: March, Mar 1, 2024 – Mar 30, 2024' })
    expect(trigger).toHaveTextContent(/^March/)
  })

  it('clears the preset on a manual change', async () => {
    const onPresetChange = vi.fn()
    const { user, onChange } = await open({ presets, defaultPreset: 'march', onPresetChange })
    expect(day('March 15, 2024').closest('td')).toHaveAttribute('aria-selected', 'true')
    await user.click(day('March 5, 2024'))
    expect(onPresetChange).toHaveBeenLastCalledWith(null)
    expect(onChange).toHaveBeenLastCalledWith({ from: d(2024, 3, 5), to: undefined })
  })

  it('a preset without id clears an active one', async () => {
    const onPresetChange = vi.fn()
    const { user } = await open({ presets, defaultPreset: 'march', onPresetChange })
    await user.click(screen.getByRole('button', { name: 'No id' }))
    expect(onPresetChange).toHaveBeenLastCalledWith(null)
  })

  it('shows a controlled preset without a value and lets it win over value', () => {
    render(<DateRangePicker aria-label="Period" locale="en-US" presets={presets} preset="march" value={{ from: d(2020, 1, 1), to: d(2020, 1, 2) }} />)
    expect(screen.getByRole('button', { name: 'Period: March, Mar 1, 2024 – Mar 30, 2024' })).toBeInTheDocument()
  })

  it('names the trigger with preset and dates inside a Field', () => {
    render(
      <Field label="Range">
        <DateRangePicker locale="en-US" presets={presets} preset="march" />
      </Field>,
    )
    // jsdom's name computation skips a self-reference in aria-labelledby; browsers read the trigger's content, so check that.
    const trigger = screen.getByRole('button', { name: /Range/ })
    expect(trigger.getAttribute('aria-labelledby')).toContain(trigger.id)
    expect(screen.getByText('March')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('March, Mar 1, 2024 – Mar 30, 2024')).toHaveClass('sr-only')
  })

  it('handles an all-time preset: label, empty calendar, nothing submitted, clearable', async () => {
    const onPresetChange = vi.fn()
    const user = userEvent.setup()
    render(
      <form>
        <DateRangePicker aria-label="Period" locale="en-US" name="period" presets={presets} defaultPreset="all" onPresetChange={onPresetChange} defaultMonth={d(2024, 3, 1)} />
      </form>,
    )
    const trigger = screen.getByRole('button', { name: 'Period: All time' })
    expect(submitted()).toEqual([])
    await user.click(trigger)
    await screen.findByRole('grid')
    expect(document.querySelector('[aria-selected="true"]')).toBeNull()
    expect(screen.getByRole('button', { name: 'All time' })).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: 'Clear' }))
    expect(onPresetChange).toHaveBeenLastCalledWith(null)
  })

  it('submits open ends positionally', () => {
    render(
      <form>
        <DateRangePicker aria-label="Period" locale="en-US" name="period" presets={presets} defaultPreset="since" />
      </form>,
    )
    expect(screen.getByRole('button', { name: 'Period: Since Feb, Feb 1, 2024 – …' })).toBeInTheDocument()
    expect(submitted()).toEqual(['2024-02-01', ''])
  })

  it('shows an end-only range and submits it as the end', () => {
    render(
      <form>
        <DateRangePicker aria-label="Period" locale="en-US" name="period" defaultValue={{ to: d(2024, 3, 9) }} />
      </form>,
    )
    expect(screen.getByRole('button', { name: 'Period: … – Mar 9, 2024' })).toBeInTheDocument()
    expect(submitted()).toEqual(['', '2024-03-09'])
  })

  it('falls back to the value for an unknown preset id', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(<DateRangePicker aria-label="Period" locale="en-US" presets={presets} preset="bogus" defaultValue={{ from: d(2024, 3, 1), to: d(2024, 3, 3) }} />)
    expect(screen.getByRole('button', { name: 'Period: Mar 1, 2024 – Mar 3, 2024' })).toBeInTheDocument()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('bogus'))
    warn.mockRestore()
  })

  it('starts a new range on a day click after an open-ended since-preset, without a hover preview', async () => {
    const { user, onChange } = await open({ presets, defaultPreset: 'since' })
    expect(screen.getByText('February 2024')).toBeInTheDocument()
    await user.hover(day('February 10, 2024'))
    expect(day('February 5, 2024').closest('td')).not.toHaveClass('bg-accent/25')
    await user.click(day('February 10, 2024'))
    expect(onChange).toHaveBeenLastCalledWith({ from: d(2024, 2, 10), to: undefined })
    // That click is the first of a new range: the second completes it.
    await user.click(day('February 12, 2024'))
    expect(onChange).toHaveBeenLastCalledWith({ from: d(2024, 2, 10), to: d(2024, 2, 12) })
  })

  it('server-renders the value, not the evaluated function preset', () => {
    const html = renderToString(<DateRangePicker aria-label="Period" locale="en-US" presets={presets} preset="march" value={{ from: d(2020, 1, 1), to: d(2020, 1, 2) }} />)
    expect(html).toContain('Jan 1, 2020')
    expect(html).not.toContain('Mar 30, 2024')
  })

  it('keeps presets without ids as before', async () => {
    const onPresetChange = vi.fn()
    const { user } = await open({ presets: [{ label: 'No id', value: { from: d(2024, 3, 10), to: d(2024, 3, 12) } }], onPresetChange })
    expect(screen.getByRole('button', { name: 'No id' })).not.toHaveAttribute('aria-pressed')
    await user.click(screen.getByRole('button', { name: 'No id' }))
    expect(onPresetChange).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Period: Mar 10, 2024 – Mar 12, 2024' })).toBeInTheDocument()
  })
})

describe('DatePicker', () => {
  it('picks a day as local midnight and closes', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<DatePicker aria-label="Due" locale="en-US" defaultMonth={d(2024, 3, 1)} onValueChange={onValueChange} />)
    await user.click(screen.getByRole('button', { name: /Due/ }))
    await user.click(day('March 5, 2024'))
    expect(onValueChange).toHaveBeenCalledWith(d(2024, 3, 5))
    await waitFor(() => expect(screen.queryByRole('grid')).not.toBeInTheDocument())
  })

  it('marks the trigger invalid from the prop and from a Field error', () => {
    const { unmount } = render(<DatePicker aria-label="Due" invalid />)
    const trigger = screen.getByRole('button', { name: /Due/ })
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    expect(trigger).toHaveClass('aria-invalid:border-tone-danger', 'forced-colors:aria-invalid:border-dashed')
    unmount()
    render(
      <Field label="Due" error="Required">
        <DatePicker />
      </Field>,
    )
    expect(screen.getByRole('button', { name: /Due/ })).toHaveAttribute('aria-invalid', 'true')
  })
})

describe('TimeInput', () => {
  it('reports HH:MM and is labelled by its Field', async () => {
    const onValueChange = vi.fn()
    render(
      <Field label="Starts">
        <TimeInput onValueChange={onValueChange} />
      </Field>,
    )
    const input = screen.getByLabelText('Starts')
    expect(input).toHaveAttribute('type', 'time')
    await userEvent.type(input, '09:30')
    expect(onValueChange).toHaveBeenLastCalledWith('09:30')
  })
})
